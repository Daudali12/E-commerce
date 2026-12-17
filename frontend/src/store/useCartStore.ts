'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Design } from '../types';
type Store = { items: CartItem[]; open: boolean; add: (design: Design) => void; remove: (id: string) => void; quantity: (id: string, qty: number) => void; clear: () => void; setOpen: (open: boolean) => void };
export const useCartStore = create<Store>()(persist((set) => ({ items: [], open: false, add: design => set(s => ({ items: [...s.items, { id: crypto.randomUUID(), design, qty: 1 }], open: true })), remove: id => set(s => ({ items: s.items.filter(i => i.id !== id) })), quantity: (id, qty) => set(s => ({ items: s.items.map(i => i.id === id ? { ...i, qty: Math.max(1, Math.min(100, qty || 1)) } : i) })), clear: () => set({ items: [] }), setOpen: open => set({ open }) }), { name: 'thread-cart', partialize: state => ({ items: state.items }) }));
