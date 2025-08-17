import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { IBrand } from '../shared/models/brand';
import { IProduct } from '../shared/models/product';
import { IType } from '../shared/models/productType';
import { ShopParams } from '../shared/models/shopParams';
import { ShopService } from './shop.service';
import axios from 'axios';

interface Product {
  name: string;
  id: number;
  title: string;
  pictureUrl: string;
  price: number;
}

@Component({
  selector: 'app-shop',
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.scss']
})
export class ShopComponent implements OnInit {
  @ViewChild('search', {static: false}) searchTerm: ElementRef;
  
  // For the full shop functionality
  products: IProduct[];
  brands: IBrand[];
  types: IType[];
  shopParams: ShopParams;
  totalCount: number;
  
  // For simple display
  simpleProducts: Product[] = [];
  isLoading = true;
  
  sortOptions = [
    {name: 'Alphabetical', value: 'name'},
    {name: 'Price: Low to high', value: 'priceAsc'},
    {name: 'Price: High to low', value: 'priceDesc'},
  ]

  constructor(private shopService: ShopService) { 
    this.shopParams = this.shopService.getShopParams();
  }

  async ngOnInit(): Promise<void> {
    // Load both simple products and full shop data
    await this.loadSimpleProducts();
    this.getProducts(true);
    this.getBrands();
    this.getTypes();
  }

  // Simple axios approach
  async loadSimpleProducts(): Promise<void> {
    try {
      this.isLoading = true;
      const response = await axios.get<Product[]>('http://localhost:5020/api/Products');
      this.simpleProducts = response.data;
    } catch (error) {
      console.error('❌ Error loading simple products:', error);
    } finally {
      this.isLoading = false;
    }
  }

  // Full shop service approach
  getProducts(useCache = false) {
    this.shopService.getProducts(useCache).subscribe(response => {
      this.products = response.data;
      this.totalCount = response['totalCount'];
    }, error => {
      console.log(error);
    })
  }

  getBrands() {
    this.shopService.getBrands().subscribe(response => {
      console.log('Brands loaded:', response); // Debug log
      this.brands = [{id: 0, name: 'All'}, ...response];
    }, error => {
      console.log('Error loading brands:', error);
    })
  }

  getTypes() {
    this.shopService.getTypes().subscribe(response => {
      console.log('Types loaded:', response); // Debug log
      this.types = [{id: 0, name: 'All'}, ...response];
    }, error => {
      console.log('Error loading types:', error);
    })
  }

  onBrandSelected(brandId: number) {
    const params = this.shopService.getShopParams();
    params.brandId = brandId;
    params.pageNumber = 1;
    this.shopService.setShopParams(params);
    this.getProducts();
  }

  onTypeSelected(typeId: number) {
    const params = this.shopService.getShopParams();
    params.typeId = typeId;
    params.pageNumber = 1;
    this.shopService.setShopParams(params);
    this.getProducts();
  }

  onSortSelected(sort: string) {
    const params = this.shopService.getShopParams();
    params.sort = sort;
    this.shopService.setShopParams(params);
    this.getProducts();
  }

  onPageChanged(event: any) {
    const params = this.shopService.getShopParams();
    if (params.pageNumber !== event) {
      params.pageNumber = event;
      this.shopService.setShopParams(params);
      this.getProducts(true);
    }
  }

  onSearch() {
    const params = this.shopService.getShopParams();
    params.search = this.searchTerm.nativeElement.value;
    params.pageNumber = 1;
    this.shopService.setShopParams(params);
    this.getProducts();
  }

  onReset() {
    this.searchTerm.nativeElement.value = '';
    this.shopParams = new ShopParams();
    this.shopService.setShopParams(this.shopParams);
    this.getProducts();
  }
}