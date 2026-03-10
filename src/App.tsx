/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, type FormEvent } from 'react';
import { Search, Info, MapPin, Heart, ExternalLink, Loader2, Cat } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getBreedInfo, getCatImages, type CatBreed, type CatImage } from './services/catService';

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [breed, setBreed] = useState<CatBreed | null>(null);
  const [images, setImages] = useState<CatImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setBreed(null);
    setImages([]);

    try {
      const breedInfo = await getBreedInfo(query);
      if (breedInfo) {
        setBreed(breedInfo);
        const catImages = await getCatImages(breedInfo.id);
        setImages(catImages);
      } else {
        setError("We couldn't find that specific breed. Try something like 'Bengal', 'Siamese', or 'Maine Coon'.");
      }
    } catch (err) {
      setError("Something went wrong while fetching cat data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <header className="pt-16 pb-12 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5A5A40] text-white rounded-full mb-6">
            <Cat size={32} />
          </div>
          <h1 className="serif text-5xl md:text-6xl font-light mb-4 tracking-tight">
            Cat Breed Explorer
          </h1>
          <p className="text-black/60 max-w-lg mx-auto text-lg">
            Enter a breed name to discover beautiful photos and fascinating facts about your favorite felines.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.form
          onSubmit={handleSearch}
          className="mt-10 max-w-2xl mx-auto relative"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="relative flex items-center">
            <Search className="absolute left-6 text-black/30" size={20} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search breed (e.g. Ragdoll, Persian...)"
              className="input-field pl-14 pr-32 text-lg"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 btn-primary py-3 px-6 text-sm"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Search'}
            </button>
          </div>
        </motion.form>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <Loader2 className="animate-spin text-[#5A5A40] mb-4" size={48} />
              <p className="text-black/40 font-medium">Finding the perfect cats for you...</p>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-100 text-red-800 p-6 rounded-[24px] text-center max-w-md mx-auto"
            >
              <p>{error}</p>
            </motion.div>
          )}

          {breed && !loading && (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-12"
            >
              {/* Breed Info Card */}
              <section className="grid md:grid-columns-2 gap-8 items-start">
                <div className="card p-8 md:p-10">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="px-3 py-1 bg-[#5A5A40]/10 text-[#5A5A40] text-xs font-bold uppercase tracking-wider rounded-full">
                      Breed Profile
                    </span>
                  </div>
                  <h2 className="serif text-4xl font-medium mb-4">{breed.name}</h2>
                  <p className="text-black/70 leading-relaxed mb-8 text-lg">
                    {breed.description}
                  </p>

                  <div className="grid grid-cols-2 gap-6 border-t border-black/5 pt-8">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-black/40 text-xs font-bold uppercase tracking-widest">
                        <MapPin size={14} /> Origin
                      </div>
                      <p className="font-medium">{breed.origin}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-black/40 text-xs font-bold uppercase tracking-widest">
                        <Heart size={14} /> Life Span
                      </div>
                      <p className="font-medium">{breed.life_span} years</p>
                    </div>
                    <div className="col-span-2 space-y-1">
                      <div className="flex items-center gap-2 text-black/40 text-xs font-bold uppercase tracking-widest">
                        <Info size={14} /> Temperament
                      </div>
                      <p className="font-medium">{breed.temperament}</p>
                    </div>
                  </div>

                  {breed.wikipedia_url && (
                    <a
                      href={breed.wikipedia_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-8 text-[#5A5A40] font-medium hover:underline"
                    >
                      Learn more on Wikipedia <ExternalLink size={16} />
                    </a>
                  )}
                </div>

                {/* Image Gallery */}
                <div className="space-y-6">
                  <h3 className="serif text-2xl font-medium px-2">Gallery</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {images.length > 0 ? (
                      images.map((img, idx) => (
                        <motion.div
                          key={img.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="aspect-square rounded-[24px] overflow-hidden bg-black/5 group cursor-zoom-in"
                        >
                          <img
                            src={img.url}
                            alt={`${breed.name} cat`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                        </motion.div>
                      ))
                    ) : (
                      <div className="col-span-2 py-12 text-center bg-black/5 rounded-[24px]">
                        <p className="text-black/40">No additional images found for this breed.</p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {!breed && !loading && !error && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-20 text-center"
            >
              <div className="max-w-md mx-auto opacity-20 mb-6">
                <Cat size={80} className="mx-auto" />
              </div>
              <p className="text-black/30 italic">Start your journey by searching for a cat breed above.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 py-10 border-t border-black/5 text-center text-black/30 text-sm">
        <p>© {new Date().getFullYear()} Cat Breed Explorer. Powered by The Cat API & Gemini.</p>
      </footer>
    </div>
  );
}
