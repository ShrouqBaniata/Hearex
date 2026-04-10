const BASE_URL = '/jsonapi';

const DEFAULT_HEADERS = {
  'Accept': 'application/vnd.api+json',
  'Content-Type': 'application/vnd.api+json',
  'X-Requested-With': 'XMLHttpRequest',
};

/**
 * imageFields: array of image field configs
 * [
 *   { fieldName: 'field_image',       mode: 'file' },
 *   { fieldName: 'field_media_image', mode: 'media', mediaSourceField: 'field_media_image' },
 * ]
 */

const resolveImageFields = (nodes, included = [], imageFields = []) => {
  const mediaById = {};
  const filesById = {};

  included.forEach((item) => {
    if (item.type === 'file--file') filesById[item.id] = item;
    if (item.type.startsWith('media--')) mediaById[item.id] = item;
  });

 const resolveRef = (ref, mode, mediaSourceField) => {
  if (!ref) return null;

  if (mode === 'file') {
    // file fields can be typed as 'file--file' directly
    return filesById[ref.id] ?? null;
  }

  if (mode === 'media') {
    const media = mediaById[ref.id];
    if (!media) return null;
    const fileRef = media.relationships?.[mediaSourceField]?.data;
    return {
      ...media,
      file: fileRef ? filesById[fileRef.id] ?? null : null,
    };
  }

  return null;
};

  return nodes.map((node) => {
    const resolved = {};

    imageFields.forEach(({ fieldName, mode = 'file', mediaSourceField = 'field_media_image' }) => {
      const rel = node.relationships?.[fieldName]?.data;

      if (!Array.isArray(rel)) {
        // Single (limited cardinality)
        resolved[`${fieldName}_resolved`] = resolveRef(rel, mode, mediaSourceField);
      } else {
        // Multiple (unlimited cardinality)
        resolved[`${fieldName}_resolved`] = rel
          .map((r) => resolveRef(r, mode, mediaSourceField))
          .filter(Boolean);
      }
    });

    return { ...node, ...resolved };
  });
};

const buildInclude = (imageFields = []) =>
  imageFields
    .flatMap(({ fieldName, mode, mediaSourceField = 'field_media_image' }) =>
      mode === 'media'
        ? [`${fieldName}`, `${fieldName}.${mediaSourceField}`]
        : [`${fieldName}`] // file mode — include the field so file entity is sideloaded
    )
    .join(',');

// ─── GET all nodes ────────────────────────────────────────────────────────────

// GET all nodes — with optional image fields and filters
export const getNodes = async (type, imageFields = [], filters = {}) => {
  const include = buildInclude(imageFields);

  // Build filter query params: ?filter[field_section]=contact
  const filterParams = Object.entries(filters)
    .map(([key, value]) => `filter[${key}]=${encodeURIComponent(value)}`)
    .join('&');

  const queryParts = [
    include ? `include=${include}` : '',
    filterParams,
  ].filter(Boolean).join('&');

  const url = `${BASE_URL}/node/${type}${queryParts ? `?${queryParts}` : ''}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error('Failed to fetch');
  const data = await res.json();

  return imageFields.length
    ? resolveImageFields(data.data, data.included ?? [], imageFields)
    : data.data;
};

// ─── GET single node by UUID ──────────────────────────────────────────────────

export const getNode = async (type, uuid, imageFields = []) => {
  const include = buildInclude(imageFields);
  const url = `${BASE_URL}/node/${type}/${uuid}${include ? `?include=${include}` : ''}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error('Failed to fetch node');
  const data = await res.json();

  //console.log('raw getNode response:', data); // check what comes back

  const nodes = resolveImageFields([data.data], data.included ?? [], imageFields);
  return nodes[0];
};

// ─── GET taxonomy terms ───────────────────────────────────────────────────────
// Works the same as getNodes but targets /taxonomy_term/<vocabulary>
// imageFields config is identical to getNodes

export const getTerms = async (vocabulary, imageFields = [], filters = {}) => {
  const include = buildInclude(imageFields);

  const filterParams = Object.entries(filters)
    .map(([key, value]) => `filter[${key}]=${encodeURIComponent(value)}`)
    .join('&');

  const queryParts = [
    include ? `include=${include}` : '',
    filterParams,
  ].filter(Boolean).join('&');

  const url = `${BASE_URL}/taxonomy_term/${vocabulary}${queryParts ? `?${queryParts}` : ''}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error(`Failed to fetch taxonomy: ${vocabulary}`);
  const data = await res.json();

  return imageFields.length
    ? resolveImageFields(data.data, data.included ?? [], imageFields)
    : data.data;
};

// ─── GET single taxonomy term by UUID ────────────────────────────────────────

export const getTerm = async (vocabulary, uuid, imageFields = []) => {
  const include = buildInclude(imageFields);
  const url = `${BASE_URL}/taxonomy_term/${vocabulary}/${uuid}${include ? `?include=${include}` : ''}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error(`Failed to fetch term: ${uuid}`);
  const data = await res.json();

  const terms = resolveImageFields([data.data], data.included ?? [], imageFields);
  return terms[0];
};

export const getTermByTid = async (vocabulary, tid, imageFields = []) => {
  const include = buildInclude(imageFields);

  const queryParts = [
    `filter[drupal_internal__tid]=${tid}`,
    include ? `include=${include}` : '',
  ].filter(Boolean).join('&');

  const url = `${BASE_URL}/taxonomy_term/${vocabulary}?${queryParts}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error(`Failed to fetch term by tid: ${tid}`);
  const data = await res.json();

  if (!data.data?.length) return null;

  const terms = resolveImageFields(data.data, data.included ?? [], imageFields);
  return terms[0]; // returns single term
};
export const normalizeDrupalUrl = (url) => {
  if (!url) return null;
  // Strip the Drupal domain so the request goes through Vite proxy
  return url.replace('http://modest-turquoise-bear.168-235-125-96.cpanel.site', '');
};

// ─── Helpers (internal) ───────────────────────────────────────────────────────

const buildPool = (included) => {
  const byId  = {};
  const files = {};
  const media = {};
  const terms = {};

  included.forEach((item) => {
    byId[item.id] = item;
    if (item.type === 'file--file')                  files[item.id] = item;
    else if (item.type.startsWith('media--'))         media[item.id] = item;
    else if (item.type.startsWith('taxonomy_term--')) terms[item.id] = item;
  });

  return { byId, files, media, terms };
};

const buildFullInclude = ({ imageFields = [], documentFields = [], taxonomyFields = [], paragraphField = 'field_paragraphs', paragraphFields = {} }) => {
  const paths = new Set();

  const addImagePaths = (prefix, fields) => {
    fields.forEach(({ fieldName, mode, mediaSourceField = 'field_media_image' }) => {
      const p = prefix ? `${prefix}.${fieldName}` : fieldName;
      paths.add(p);
      if (mode === 'media') paths.add(`${p}.${mediaSourceField}`);
    });
  };

  const addDocumentPaths = (prefix, fields) => {
    fields.forEach(({ fieldName, mediaSourceField = 'field_media_file' }) => {
      const p = prefix ? `${prefix}.${fieldName}` : fieldName;
      paths.add(p);
      paths.add(`${p}.${mediaSourceField}`);
    });
  };

  const addTaxonomyPaths = (prefix, fields) => {
    fields.forEach(({ fieldName, termImageFields = [], termDocumentFields = [] }) => {
      const p = prefix ? `${prefix}.${fieldName}` : fieldName;
      paths.add(p);
      addImagePaths(p, termImageFields);
      addDocumentPaths(p, termDocumentFields);
    });
  };

  addImagePaths('', imageFields);
  addDocumentPaths('', documentFields);
  addTaxonomyPaths('', taxonomyFields);

  // Always include the paragraphField so paragraph entities are sideloaded,
  // even when no per-type config (paragraphFields) is provided.
  if (paragraphField) {
    paths.add(paragraphField);
    Object.values(paragraphFields).forEach((cfg) => {
      addImagePaths(paragraphField, cfg.imageFields    ?? []);
      addDocumentPaths(paragraphField, cfg.documentFields ?? []);
      addTaxonomyPaths(paragraphField, cfg.taxonomyFields ?? []);
    });
  }

  return [...paths].join(',');
};

const resolveMediaRef = (ref, pool, mode, mediaSourceField) => {
  if (!ref) return null;
  if (mode === 'file') return pool.files[ref.id] ?? null;
  if (mode === 'media') {
    const mediaEntity = pool.media[ref.id];
    if (!mediaEntity) return null;
    const fileRef = mediaEntity.relationships?.[mediaSourceField]?.data;
    return { ...mediaEntity, file: fileRef ? pool.files[fileRef.id] ?? null : null };
  }
  return null;
};

const resolveDocumentRef = (ref, pool, mediaSourceField) => {
  if (!ref) return null;
  const mediaEntity = pool.media[ref.id];
  if (!mediaEntity) return null;
  const fileRef = mediaEntity.relationships?.[mediaSourceField]?.data;
  return { ...mediaEntity, file: fileRef ? pool.files[fileRef.id] ?? null : null };
};

const resolveAllFields = (entity, pool, { imageFields = [], documentFields = [], taxonomyFields = [] }) => {
  const resolved = {};

  imageFields.forEach(({ fieldName, mode = 'file', mediaSourceField = 'field_media_image' }) => {
    const rel = entity.relationships?.[fieldName]?.data;
    resolved[`${fieldName}_resolved`] = Array.isArray(rel)
      ? rel.map((r) => resolveMediaRef(r, pool, mode, mediaSourceField)).filter(Boolean)
      : resolveMediaRef(rel, pool, mode, mediaSourceField);
  });

  documentFields.forEach(({ fieldName, mediaSourceField = 'field_media_file' }) => {
    const rel = entity.relationships?.[fieldName]?.data;
    resolved[`${fieldName}_resolved`] = Array.isArray(rel)
      ? rel.map((r) => resolveDocumentRef(r, pool, mediaSourceField)).filter(Boolean)
      : resolveDocumentRef(rel, pool, mediaSourceField);
  });

  taxonomyFields.forEach(({ fieldName, termImageFields = [], termDocumentFields = [] }) => {
    const rel = entity.relationships?.[fieldName]?.data;

    const resolveTerm = (ref) => {
      if (!ref) return null;
      const term = pool.terms[ref.id];
      if (!term) return null;
      if (!termImageFields.length && !termDocumentFields.length) return term;
      return resolveAllFields(term, pool, {
        imageFields:    termImageFields,
        documentFields: termDocumentFields,
        taxonomyFields: [],
      });
    };

    resolved[`${fieldName}_resolved`] = Array.isArray(rel)
      ? rel.map(resolveTerm).filter(Boolean)
      : resolveTerm(rel);
  });

  return { ...entity, ...resolved };
};

const resolveParagraphsFromPool = (node, pool, paragraphField, paragraphFields) => {
  const rel = node.relationships?.[paragraphField]?.data;
  if (!rel) return [];

  return (Array.isArray(rel) ? rel : [rel])
    .map((ref) => {
      const paragraph = pool.byId[ref.id];
      if (!paragraph) return null;
      const typeConfig = paragraphFields[paragraph.type];
      if (!typeConfig) return paragraph;
      return resolveAllFields(paragraph, pool, {
        imageFields:    typeConfig.imageFields    ?? [],
        documentFields: typeConfig.documentFields ?? [],
        taxonomyFields: typeConfig.taxonomyFields ?? [],
      });
    })
    .filter(Boolean);
};

// ─── GET single node with paragraphs, media images, media documents, taxonomy ─

/**
 * imageFields:    [{ fieldName, mode: 'file'|'media', mediaSourceField? }]
 * documentFields: [{ fieldName, mediaSourceField? }]
 * taxonomyFields: [{ fieldName, termImageFields?, termDocumentFields? }]
 * paragraphField: 'field_paragraphs'
 * paragraphFields: {
 *   'paragraph--type': { imageFields, documentFields, taxonomyFields }
 * }
 */
export const getNodeFull = async (
  type,
  uuid,
  {
    imageFields    = [],
    documentFields = [],
    taxonomyFields = [],
    paragraphField  = 'field_paragraphs',
    paragraphFields = {},
  } = {}
) => {
  const include = buildFullInclude({ imageFields, documentFields, taxonomyFields, paragraphField, paragraphFields });
  const url = `${BASE_URL}/node/${type}/${uuid}${include ? `?include=${include}` : ''}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error('Failed to fetch node');
  const data = await res.json();

  const pool = buildPool(data.included ?? []);
  const node = resolveAllFields(data.data, pool, { imageFields, documentFields, taxonomyFields });
  const paragraphs = resolveParagraphsFromPool(node, pool, paragraphField, paragraphFields);

  return { ...node, [`${paragraphField}_resolved`]: paragraphs };
};

// ─── GET all nodes with paragraphs, media images, media documents, taxonomy ───

export const getNodesFull = async (
  type,
  {
    imageFields    = [],
    documentFields = [],
    taxonomyFields = [],
    paragraphField  = 'field_paragraphs',
    paragraphFields = {},
    filters         = {},
  } = {}
) => {
  const include = buildFullInclude({ imageFields, documentFields, taxonomyFields, paragraphField, paragraphFields });

  const filterParams = Object.entries(filters)
    .map(([key, value]) => `filter[${key}]=${encodeURIComponent(value)}`)
    .join('&');

  const queryParts = [
    include ? `include=${include}` : '',
    filterParams,
  ].filter(Boolean).join('&');

  const url = `${BASE_URL}/node/${type}${queryParts ? `?${queryParts}` : ''}`;

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error('Failed to fetch nodes');
  const data = await res.json();

  const pool = buildPool(data.included ?? []);

  return data.data.map((entity) => {
    const node = resolveAllFields(entity, pool, { imageFields, documentFields, taxonomyFields });
    const paragraphs = resolveParagraphsFromPool(node, pool, paragraphField, paragraphFields);
    return { ...node, [`${paragraphField}_resolved`]: paragraphs };
  });
};


// ─── GET single node by Drupal internal ID (nid) ─────────────────────────────

export const getNodeByNid = async (type, nid, imageFields = []) => {
  const include = buildInclude(imageFields);

  const queryParts = [
    `filter[drupal_internal__nid]=${nid}`,
    include ? `include=${include}` : '',
  ].filter(Boolean).join('&');

  const url = `${BASE_URL}/node/${type}?${queryParts}`;
  

  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error(`Failed to fetch node by nid: ${nid}`);
  const data = await res.json();

  if (!data.data?.length) return null;

  const nodes = resolveImageFields(data.data, data.included ?? [], imageFields);
  return nodes[0];
};

// ─── GET single node by nid — full resolution (paragraphs, docs, taxonomy) ───

export const getNodeFullByNid = async (
  type,
  nid,
  {
    imageFields    = [],
    documentFields = [],
    taxonomyFields = [],
    paragraphField  = 'field_paragraphs',
    paragraphFields = {},
  } = {}
) => {
  const include = buildFullInclude({ imageFields, documentFields, taxonomyFields, paragraphField, paragraphFields });

  const queryParts = [
    `filter[drupal_internal__nid]=${nid}`,
    include ? `include=${include}` : '',
  ].filter(Boolean).join('&');

  const url = `${BASE_URL}/node/${type}?${queryParts}`;
  console.log('Fetching node by nid with URL:', nid); 
  const res = await fetch(url, { method: 'GET', headers: DEFAULT_HEADERS });
  if (!res.ok) throw new Error(`Failed to fetch node by nid: ${nid}`);
  const data = await res.json();

  if (!data.data?.length) return null;

  const pool = buildPool(data.included ?? []);
  const node = resolveAllFields(data.data[0], pool, { imageFields, documentFields, taxonomyFields });
  const paragraphs = resolveParagraphsFromPool(node, pool, paragraphField, paragraphFields);

  return { ...node, [`${paragraphField}_resolved`]: paragraphs };
};