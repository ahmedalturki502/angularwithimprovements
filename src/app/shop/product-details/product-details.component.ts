import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BasketService } from 'src/app/basket/basket.service';
import { IProduct } from 'src/app/shared/models/product';
import { BreadcrumbService } from 'xng-breadcrumb';
import axios from 'axios';

interface Product {
  name: string;
  id: number;
  title: string;
  pictureUrl: string;
}

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit {
  product: IProduct;
  quantity = 1;
  products: Product[] = [];

  constructor(private activatedRoute: ActivatedRoute,
    private bcService: BreadcrumbService, 
    private basketService: BasketService) {
    this.bcService.set('@productDetails', ' ')
  }

  ngOnInit(): void {
    this.loadProduct();
    this.otherProduct();
    
    // Listen for route changes to reload product data
    this.activatedRoute.params.subscribe(params => {
      if (params['id']) {
        this.loadProduct();
      }
    });

    // Debug: Subscribe to basket changes
    this.basketService.basket$.subscribe(basket => {
      console.log('Current basket state:', basket);
    });
  }

  async loadProduct() {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    try {
      // Use axios like in your home component
      const response = await axios.get<IProduct>(`http://localhost:5020/api/Products/${id}`);
      this.product = response.data;
      this.bcService.set('@productDetails', this.product.name);
      console.log('Loaded product:', this.product);
    } catch (error) {
      console.error('❌ Error loading product:', error);
    }
  }

  async otherProduct(): Promise<void> {
    try {
      // Call your backend API
      const response = await axios.get<Product[]>('http://localhost:5020/api/Products');
      this.products = response.data.slice(4,8);
    } catch (error) {
      console.error('❌ Error loading products:', error);
    } 
  }

  addItemToBasket() {
    if (!this.product) {
      console.error('No product to add to basket');
      return;
    }
    
    console.log('Adding to basket - Product:', this.product, 'Quantity:', this.quantity);
    this.basketService.addItemToBasket(this.product, this.quantity);
    
    // Optional: Show user feedback
    alert(`Added ${this.quantity} ${this.product.name}(s) to basket!`);
  }

  incrementQuantity() {
    this.quantity++;
  }

  decrementQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }
}