import { Component, OnDestroy, OnInit } from '@angular/core';
import { AllService } from '../../../servies/all.service';
import { ActivatedRoute } from '@angular/router';
import { Inter } from '../../../interfase/inter';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css'
})
export class DetailsComponent implements OnInit, OnDestroy {
  constructor(private _AllService: AllService, private _ActivatedRoute: ActivatedRoute) {}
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

  ngOnDestroy(): void {
    this.detailSub?.unsubscribe();
  }
}
