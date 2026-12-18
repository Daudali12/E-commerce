export type ShirtColor = 'Black' | 'White' | 'Forest Green' | 'Red';
export type Size = 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type Side = 'front' | 'back';
export type PrintStyle = 'Classic Clean' | 'Vintage / Distressed' | 'Minimalist Typography' | 'Bold Streetwear' | 'Anime / Comic Poster' | 'Neon / Glow';
export interface Design { id: string; name?: string; shirtColor: ShirtColor; size: Size; side: Side; customText: string; font: string; textColor: string; printStyle: PrintStyle; uploadedImageUrl: string; previewSnapshotUrl: string; position: { x: number; y: number; scale: number; rotation: number }; sides?: Partial<Record<Side, SideArtwork>> }
export type SideArtwork = Pick<Design, 'customText' | 'font' | 'textColor' | 'printStyle' | 'uploadedImageUrl' | 'position'>;
export interface CartItem { id: string; design: Design; qty: number }
export interface Template { _id: string; name: string; slug: string; category: string; defaultColor: ShirtColor; defaultText: string; printStyle: PrintStyle; mockupUrl: string; price: number; isFeatured: boolean }
export interface Customer { fullName: string; phone: string; email: string; address: string; city: string }
export interface Order { paymentMethod: 'COD' | 'Card'; paymentStatus?: 'Unpaid' | 'Paid' | 'Failed'; _id: string; orderNumber: string; items: (Design & { qty: number; unitPrice: number })[]; customer: Customer; status: string; totalAmount: number; createdAt: string }
