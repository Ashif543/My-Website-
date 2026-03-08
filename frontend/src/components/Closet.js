import React from 'react';

const Closet = ({ onGarmentSelect }) => {
  const garments = [
    {
      id: 1,
      name: 'Classic White Shirt',
      image: 'https://images.unsplash.com/photo-1596755094514-f87e40cc7046?w=300&h=400&fit=crop',
      category: 'Shirts'
    },
    {
      id: 2,
      name: 'Floral Summer Dress',
      image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=300&h=400&fit=crop',
      category: 'Dresses'
    },
    {
      id: 3,
      name: 'Denim Jacket',
      image: 'https://images.unsplash.com/photo-1576870545444-5c1b5b6b8b8b?w=300&h=400&fit=crop',
      category: 'Jackets'
    },
    {
      id: 4,
      name: 'Black Evening Gown',
      image: 'https://images.unsplash.com/photo-1539008895299-d33a3f56d4d0?w=300&h=400&fit=crop',
      category: 'Dresses'
    },
    {
      id: 5,
      name: 'Casual T-Shirt',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=400&fit=crop',
      category: 'T-Shirts'
    },
    {
      id: 6,
      name: 'Business Suit',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop',
      category: 'Suits'
    },
    {
      id: 7,
      name: 'Summer Shorts',
      image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=300&h=400&fit=crop',
      category: 'Bottoms'
    },
    {
      id: 8,
      name: 'Winter Coat',
      image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=300&h=400&fit=crop',
      category: 'Coats'
    }
  ];

  return (
    <div className="mt-16">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Choose from our Closet</h2>
        <p className="text-gray-300">Select a garment from our collection to try on</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {garments.map((garment) => (
          <div
            key={garment.id}
            onClick={() => onGarmentSelect(garment.image)}
            className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 hover:border-purple-500 hover:bg-opacity-70"
          >
            <div className="aspect-w-3 aspect-h-4">
              <img
                src={garment.image}
                alt={garment.name}
                className="w-full h-64 object-cover"
                loading="lazy"
              />
            </div>
            <div className="p-4">
              <h3 className="text-white font-semibold text-sm mb-1">{garment.name}</h3>
              <p className="text-gray-400 text-xs">{garment.category}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Closet;
