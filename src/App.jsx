import { useEffect } from 'react';
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Services from './components/Services.jsx'
import BrandsSection from './components/BrandsSection.jsx'
import ArticlesPreview from './components/ArticlesPreview.jsx'
import HearingAidBrandDetail from './components/HearingAidBrandDetail.jsx'
import ProductDetail from './components/ProductDetail.jsx'
import DeviceDetail from './components/DeviceDetail.jsx'
import Testimonials from './components/Testimonials.jsx'
import Articles from './pages/Articles.jsx'
import ArticleDetails from './pages/ArticleDetails.jsx'
import Contact from './pages/contact.jsx'
import { AboutUs } from './pages/AboutUs.jsx'
import { Footer } from './components/Footer.jsx';  
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

function Home(){

  return(
    <>
      <Hero section={'home_page'}/>
      <Services/>
      <BrandsSection/>
      <ArticlesPreview/>
      <Testimonials/>
    </>
  )

}

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (

    <>
      <Header/>

      <Routes>

        <Route path="/" element={<Home/>}/>

        <Route path="/about" element={<AboutUs/>}/>
        <Route path="/articles/:id" element={<ArticleDetails/>}/>
        <Route path="/articles" element={<Articles/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path="/hearing-aid/:brandId" element={<HearingAidBrandDetail/>}/>
        <Route path="/product/:brandId/:productId" element={<ProductDetail/>}/>
        <Route path="/devices/:deviceId" element={<DeviceDetail/>}/>

      </Routes>

      <Footer/>

    </>

  )

}

export default App


