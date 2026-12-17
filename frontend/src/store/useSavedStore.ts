'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Design } from '../types';
type Store = { designs: Design[]; save: (design: Design) => void; remove: (id: string) => void };
export const useSavedStore = create<Store>()(persist(set => ({ designs: [], save: design => set(s => ({ designs: [design, ...s.designs.filter(d => d.id !== design.id)] })), remove: id => set(s => ({ designs: s.designs.filter(d => d.id !== id) })) }), { name: 'thread-saved' }));
