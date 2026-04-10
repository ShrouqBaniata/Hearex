
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useNavigate } from "react-router-dom";   
import { Calendar, User, ArrowRight, Clock } from 'lucide-react';
import { getNodes } from '../services/drupalAPI';
import { useEffect, useState } from 'react';
import { normalizeDrupalUrl } from '../services/drupalAPI';

function Articles() {

  

  const navigate = useNavigate();
  const [articlesNode, setArticles] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getNodes('news', [{ fieldName: 'field_images', mode: 'media', mediaSourceField: 'field_media_image' }])
      .then(setArticles)
      .catch(setError)
  }, []);

  
  if (error) return <p>Error: {error.message}</p>;
  const getImageUrl = (article) => {
    const resolved = article.field_images_resolved;
    if (!resolved) return null;
    const url = Array.isArray(resolved)
      ? resolved[0]?.file?.attributes?.uri?.url
      : resolved.file?.attributes?.uri?.url;
    return normalizeDrupalUrl(url);
  };

 return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#383838] mb-4">
            Latest Articles & News
          </h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto">
            Stay informed about the latest developments in hearing healthcare.
          </p>
        </div>

        {/* Articles Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {articlesNode.map((article) => {
            const imageUrl = getImageUrl(article);

            return (
              <Card
                key={article.id}
                className="group hover:shadow-2xl hover:shadow-[#8ac642]/20 transition-all duration-500 border-0 shadow-lg overflow-hidden cursor-pointer"
                onClick={() => navigate(`/articles/${article.id}`)}
              >
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={article.attributes.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      crossOrigin="use-credentials"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      No image
                    </div>
                  )}
                </div>

                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-[#383838] mb-2 line-clamp-2">
                    {article.attributes.title}
                  </h3>

                  <div className="flex flex-wrap gap-3 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar size={14} />
                      <span>{article.attributes.field_date}</span>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {article.attributes.field_subtitle}
                  </p>

                  <div className="flex items-center text-[#8ac642] font-semibold hover:gap-2 transition-all">
                    Read More <ArrowRight size={16} className="ml-1" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

      
      </div>
    </section>
  );

}

export default Articles;