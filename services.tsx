import { useState, useEffect } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { useCreateBoxListing } from "@/hooks/use-box-listings";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBoxListingSchema, EGG_GROUPS } from "@shared/schema";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Loader2, Package, Calculator, ArrowRight } from "lucide-react";
import { z } from "zod";
import { useLocation } from "wouter";

type FormData = z.infer<typeof insertBoxListingSchema>;

export default function ServicesPage() {
  const [listingType, setListingType] = useState<"pokemon" | "egg_group">("pokemon");
  const [spriteUrl, setSpriteUrl] = useState<string | null>(null);
  const [_, setLocation] = useLocation();
  const createMutation = useCreateBoxListing();

  const form = useForm<FormData>({
    resolver: zodResolver(insertBoxListingSchema),
    defaultValues: {
      listingType: "pokemon",
      name: "",
      amount: 1,
      pricePerBox: 0,
      totalPrice: 0,
      sellerIgn: ""
    }
  });

  const pokemonName = form.watch("name");
  const amount = form.watch("amount");
  const price = form.watch("pricePerBox");

  // Auto-calculate total
  useEffect(() => {
    form.setValue("totalPrice", (amount || 0) * (price || 0));
  }, [amount, price, form]);

  // Fetch sprite on name change (debounced manually by effect)
  useEffect(() => {
    if (listingType === 'pokemon' && pokemonName && pokemonName.length > 2) {
      const timer = setTimeout(() => {
        setSpriteUrl(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonName.toLowerCase()}.png`);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setSpriteUrl(null);
    }
  }, [pokemonName, listingType]);

  const onSubmit = (data: FormData) => {
    createMutation.mutate({ ...data, listingType }, {
      onSuccess: () => {
        form.reset();
        setLocation("/market"); // Redirect to market after posting
      }
    });
  };

  return (
    <LayoutShell>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-display font-bold text-white mb-2">Service Hub</h1>
          <p className="text-muted-foreground">List your Pokemon boxes for sale. Listings appear in the Marketplace.</p>
        </div>

        <Card className="bg-[#2B2D31] border-[#1E1F22] shadow-xl p-8">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Type Selector */}
            <div className="space-y-4">
              <Label className="text-lg font-display">What are you selling?</Label>
              <RadioGroup 
                defaultValue="pokemon" 
                onValueChange={(v) => { setListingType(v as any); form.setValue('listingType', v); }}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem value="pokemon" id="type-pokemon" className="peer sr-only" />
                  <Label 
                    htmlFor="type-pokemon"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                  >
                    <Package className="mb-3 h-6 w-6" />
                    Pokemon Box
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="egg_group" id="type-egg" className="peer sr-only" />
                  <Label 
                    htmlFor="type-egg"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                  >
                    <div className="mb-3 h-6 w-6 rounded-full border-2 border-current" />
                    Egg Group
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Dynamic Content Based on Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="space-y-4">
                {listingType === 'pokemon' ? (
                  <div className="space-y-2">
                    <Label>Pokemon Name</Label>
                    <Input {...form.register("name")} placeholder="e.g. Charmander" className="bg-[#1E1F22]" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>Egg Group</Label>
                    <Select onValueChange={(v) => form.setValue("name", v)}>
                      <SelectTrigger className="bg-[#1E1F22]">
                        <SelectValue placeholder="Select Group" />
                      </SelectTrigger>
                      <SelectContent>
                        {EGG_GROUPS.map(g => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>In-Game Name (IGN)</Label>
                  <Input {...form.register("sellerIgn")} placeholder="Your Trainer Name" className="bg-[#1E1F22]" />
                  <p className="text-xs text-muted-foreground">Will be shown in the marketplace listing.</p>
                </div>
              </div>

              {/* Preview Image Area */}
              <div className="bg-[#1E1F22] rounded-lg aspect-square flex flex-col items-center justify-center p-6 border border-white/5 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                {listingType === 'pokemon' && spriteUrl ? (
                  <img src={spriteUrl} alt="Preview" className="w-32 h-32 object-contain pixelated animate-in fade-in zoom-in duration-300" />
                ) : listingType === 'egg_group' ? (
                  <div className="w-24 h-24 rounded-full border-4 border-dashed border-muted-foreground/30 flex items-center justify-center">
                    <span className="text-xs text-muted-foreground font-mono">EGG</span>
                  </div>
                ) : (
                  <Package className="w-16 h-16 text-muted-foreground/30" />
                )}
                <p className="mt-4 text-sm font-bold text-muted-foreground uppercase tracking-widest">
                  {form.watch("name") || "Select Item"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Box Amount</Label>
                <Input type="number" {...form.register("amount", { valueAsNumber: true })} className="bg-[#1E1F22]" />
              </div>
              <div className="space-y-2">
                <Label>Price Per Box</Label>
                <Input type="number" {...form.register("pricePerBox", { valueAsNumber: true })} className="bg-[#1E1F22]" />
              </div>
              <div className="space-y-2">
                <Label className="text-primary">Total Price</Label>
                <div className="h-10 px-3 flex items-center bg-primary/10 border border-primary/20 rounded-md font-bold text-primary text-lg font-mono">
                  ${(form.watch("totalPrice") || 0).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#1E1F22] flex items-center justify-end gap-4">
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <Calculator size={16} />
                <span>Auto-calculated total</span>
              </div>
              <ShinyButton type="submit" disabled={createMutation.isPending} className="w-40">
                {createMutation.isPending ? <Loader2 className="animate-spin" /> : (
                  <span className="flex items-center gap-2">List Item <ArrowRight size={16} /></span>
                )}
              </ShinyButton>
            </div>

          </form>
        </Card>
      </div>
    </LayoutShell>
  );
}
