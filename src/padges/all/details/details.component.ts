import { Component, OnDestroy, OnInit } from '@angular/core';
import { AllService } from '../../../servies/all.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Inter } from '../../../interfase/inter';
import { Subscription } from 'rxjs';
import { CartService } from '../../../servies/cart.service';
import { HeartService } from '../../../servies/heart.service';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css'
})
export class DetailsComponent implements OnInit, OnDestroy {
  constructor(
    private _AllService: AllService,
    private _ActivatedRoute: ActivatedRoute,
    private _CartService: CartService,
    private _HeartService: HeartService
  ) {}
  detail?: Inter;
  loading = true;

  private detailSub?: Subscription;

  ngOnInit(): void {
    const productId = this._ActivatedRoute.snapshot.paramMap.get('id');
    this.detailSub = this._AllService.details(productId).subscribe(detail => {
      this.detail = detail;
      this.loading = false;
    });
  }

  get saved(): boolean {
    return this.detail ? this._HeartService.isInWishlist(this.detail.id) : false;
  }

  addToCart(item: Inter): void {
    this._CartService.addToCart(item);
  }

  toggleWishlist(item: Inter): void {
    if (this._HeartService.isInWishlist(item.id)) {
      this._HeartService.removeFromWishlist(item.id);
    } else {
      this._HeartService.addToWishlist(item);
    }
  }

  ngOnDestroy(): void {
    this.detailSub?.unsubscribe();
  }
}
