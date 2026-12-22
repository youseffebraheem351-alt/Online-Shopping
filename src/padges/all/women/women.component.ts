import { Component, OnDestroy, OnInit } from '@angular/core';
import { AllService, CatalogState } from '../../../servies/all.service';
import { Inter } from '../../../interfase/inter';
import { Subscription } from 'rxjs';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../servies/cart.service';
import { HeartService } from '../../../servies/heart.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-women',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass],
  templateUrl: './women.component.html',
  styleUrls: ['./women.component.css']
})
export class WomenComponent implements OnInit, OnDestroy {
  state: CatalogState = { items: [], loading: true, offline: false };
  skeletons = [1, 2, 3, 4, 5, 6, 7, 8];
  wishlist: any[] = [];

  private productsSub?: Subscription;
  private wishlistSub?: Subscription;

  constructor(
    private _AllService: AllService,
    private router: Router,
    private _CartService: CartService,
    private _HeartService: HeartService
  ) {}

  ngOnInit(): void {
    this.productsSub = this._AllService.catalog("women's clothing").subscribe(state => {
      this.state = state;
    });

    // ✅ استمع للتغيرات في القلوب
    this.wishlistSub = this._HeartService.wishlistItems.subscribe(items => {
      this.wishlist = items;
    });
  }

  ngOnDestroy(): void {
    this.productsSub?.unsubscribe();
    this.wishlistSub?.unsubscribe();
  }

  reload(): void {
    this.productsSub?.unsubscribe();
    this.productsSub = this._AllService.retry("women's clothing").subscribe(state => {
      this.state = state;
    });
  }

  goToDetails(id: number) {
    this.router.navigate(['/details', id]);
  }

  addToCart(item: Inter) {
    this._CartService.addToCart(item);
  }

  isInWishlist(id: number): boolean {
    return this.wishlist.some(item => item.id === id);
  }

  toggleWishlist(item: Inter) {
    if (this._HeartService.isInWishlist(item.id)) {
      this._HeartService.removeFromWishlist(item.id);
    } else {
      this._HeartService.addToWishlist(item);
    }
  }
}
