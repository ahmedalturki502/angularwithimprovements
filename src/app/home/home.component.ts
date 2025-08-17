import { Component, OnInit } from '@angular/core';
import axios from 'axios';

interface Product {
  name: string;
  id: number;
  title: string;
  pictureUrl: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  TopRatedProducts: Product[] = [];
  isLoading = true;

  constructor() {}

  async ngOnInit(): Promise<void> {
    await this.loadProducts();
  }

  async loadProducts(): Promise<void> {
    try {
      this.isLoading = true;
      
      // Call your backend API
      const response = await axios.get<Product[]>('http://localhost:5020/api/Products');
      this.products = response.data.slice(0,4);
      this.TopRatedProducts = response.data.slice(5,9);
    } catch (error) {
      console.error('❌ Error loading products:', error);
    } finally {
      this.isLoading = false;
    }
  }
}