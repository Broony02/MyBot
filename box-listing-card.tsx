import { BoxListing } from "@shared/schema";
import { Package, User, DollarSign } from "lucide-react";

export function BoxListingCard({ listing }: { listing: BoxListing }) {
  const isPokemon = listing.listingType === 'pokemon';
  
  // Dynamic Pokemon sprite URL
  const imageUrl = isPokemon 
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${listing.name.toLowerCase()}.png`
    : null; // Fallback icon for egg groups

  return (
    <div className="bg-[#2B2D31] rounded-lg border border-[#1E1F22] overflow-hidden hover:border-primary/50 transition-all duration-300 shadow-md flex flex-col">
      <div className="p-4 flex gap-4 items-center border-b border-[#1E1F22] bg-[#232428]">
        <div className="w-16 h-16 rounded-lg bg-[#313338] border border-[#1E1F22] flex items-center justify-center shrink-0">
          {imageUrl ? (
            <img src={imageUrl} alt={listing.name} className="w-14 h-14 object-contain pixelated" />
          ) : (
            <Package className="w-8 h-8 text-muted-foreground" />
          )}
        </div>
        <div>
          <div className="text-xs font-bold text-primary uppercase tracking-wider mb-0.5">
            {isPokemon ? 'Pokemon Box' : 'Egg Group Box'}
          </div>
          <h3 className="font-display font-bold text-xl text-white capitalize">{listing.name}</h3>
        </div>
      </div>

      <div className="p-4 grid grid-cols-2 gap-4">
        <div className="bg-[#313338] p-2 rounded border border-[#1E1F22]">
          <span className="text-xs text-muted-foreground block mb-1">Amount</span>
          <span className="font-mono text-lg font-bold text-white">{listing.amount} Boxes</span>
        </div>
        <div className="bg-[#313338] p-2 rounded border border-[#1E1F22]">
          <span className="text-xs text-muted-foreground block mb-1">Price/Box</span>
          <div className="flex items-center text-emerald-400 font-bold font-mono text-lg">
            <DollarSign size={14} />
            {listing.pricePerBox.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-auto p-4 bg-[#232428] border-t border-[#1E1F22] flex justify-between items-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User size={14} />
          <span>{listing.sellerIgn}</span>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted-foreground block">Total Price</span>
          <div className="font-display font-bold text-xl text-emerald-400 flex items-center justify-end">
            <DollarSign size={18} />
            {listing.totalPrice.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
