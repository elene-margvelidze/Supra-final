import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => localStorage.removeItem('favorites'));
  afterEach(() => localStorage.removeItem('favorites'));

  it('adds distinct numeric IDs and updates the count', () => {
    const service = TestBed.inject(FavoritesService);
    service.add('52771');
    service.add('52771');
    service.add('invalid');
    expect(service.ids()).toEqual(['52771']);
    expect(service.count()).toBe(1);
  });

  it('toggles and removes saved IDs', () => {
    const service = TestBed.inject(FavoritesService);
    service.toggle('52771');
    service.add('52772');
    service.toggle('52771');
    service.remove('52772');
    expect(service.count()).toBe(0);
    expect(service.has('52771')).toBe(false);
  });

  it('persists IDs and reloads them in a new service instance', () => {
    TestBed.inject(FavoritesService).add('52771');
    expect(localStorage.getItem('favorites')).toBe('["52771"]');
    TestBed.resetTestingModule();
    expect(TestBed.inject(FavoritesService).ids()).toEqual(['52771']);
  });

  it('handles malformed stored data', () => {
    localStorage.setItem('favorites', '{');
    expect(TestBed.inject(FavoritesService).ids()).toEqual([]);
  });

  it('discards invalid and duplicate entries while reading storage', () => {
    localStorage.setItem('favorites', '["52771","bad","52771",null,5,"52772"]');
    expect(TestBed.inject(FavoritesService).ids()).toEqual(['52771', '52772']);
  });

  it('clears the signal and the persisted list', () => {
    const service = TestBed.inject(FavoritesService);
    service.add('52771');
    service.clear();
    expect(service.ids()).toEqual([]);
    expect(localStorage.getItem('favorites')).toBe('[]');
  });
});
