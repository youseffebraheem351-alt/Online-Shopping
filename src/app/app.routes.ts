import { Routes } from '@angular/router';
import { LoginComponent } from '../auth/login/login.component';
import { RegisterComponent } from '../auth/register/register.component';
import { AllComponent } from '../padges/all/all.component';
import { MenComponent } from '../padges/all/men/men.component';
import { WomenComponent } from '../padges/all/women/women.component';
import { JewerlyComponent } from '../padges/all/jewerly/jewerly.component';
import { ElectorincComponent } from '../padges/all/electorinc/electorinc.component';
import { DetailsComponent } from '../padges/all/details/details.component';
import { NotfoundComponent } from '../padges/all/notfound/notfound.component';
import { authGuard } from '../gurd/auth.guard';

// ✅ ضفت صفحة Cart هنا
import { CartComponent } from '../padges/all/cart/cart.component';
import { HeartComponent } from '../padges/heart/heart.component';

export const routes: Routes = [
  // Guests land on the shop, not the login page.
  { path: '', redirectTo: 'all', pathMatch: 'full' },

  { path: 'login', component: LoginComponent, title: 'Login' },
  { path: 'register', component: RegisterComponent, title: 'Register' },

  // Browsing is public: the listing pages need no account.
  { path: 'all', component: AllComponent, title: 'All' },
  { path: 'men', component: MenComponent, title: 'Men' },
  { path: 'woman', component: WomenComponent, title: 'Woman' },
  { path: 'jewerly', component: JewerlyComponent, title: 'Jewerly' },
  { path: 'electorinc', component: ElectorincComponent, title: 'Electronics' },
  // Opening a product is where an account starts, so a guest lands on the sign-up page.
  { path: 'details/:id', component: DetailsComponent, title: 'Details', canActivate: [authGuard], data: { redirectTo: '/register' } },

  // ✅ راوت كارت الجديد
  { path: 'cart', component: CartComponent, title: 'Cart', canActivate: [authGuard] },
  { path: 'heart', component: HeartComponent, title: 'Wishlist', canActivate: [authGuard] },

  // ✅ صفحة NotFound
  { path: '**', component: NotfoundComponent }
];
