import { Routes } from '@angular/router';
import { ProductList } from './features/product-list/product-list';
import { Cart } from './features/cart/cart';
import { AdminComponent } from './admin/admin';
import { adminGuard } from './admin/guards/admin-guard';
import { Checkout } from './features/checkout/checkout';

export const routes: Routes = [
  { path: '', component: ProductList },
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout },

  {
    path: 'product/:id',
    loadComponent: () => import('./features/product-details/product-details').then(m => m.ProductDetails)
  },

  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register').then(m => m.Register)
  },
  {
    path: 'my-orders',
    loadComponent: () => import('./features/my-orders/my-orders').then(m => m.MyOrders)
  },
  {
  path: 'profile',
  loadComponent: () => import('./features/user-profile/user-profile').then(m => m.UserProfile)
},
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [adminGuard],
    children: [
      { path: 'overview', loadComponent: () => import('./admin/overview/overview').then(m => m.OverviewComponent) },
      { path: 'products', loadComponent: () => import('./admin/manage-products/manage-products').then(m => m.ManageProducts) },
      { path: 'categories', loadComponent: () => import('./admin/manage-categories/manage-categories').then(m => m.ManageCategories) },
      { path: 'orders', loadComponent: () => import('./admin/manage-orders/manage-orders').then(m => m.ManageOrders) },
      { path: 'users', loadComponent: () => import('./admin/mangeuser/mangeuser').then(m => m.ManageUsers) },
      { path: '', redirectTo: 'overview', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];
