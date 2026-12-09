<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Smartphone Charger',
                'price' => 250000,
                'description' => 'MagSafe fast wireless charging pad with sleek design.',
                'image_url' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
                'category' => 'Elektronik',
                'stock' => 15,
            ],
            [
                'name' => 'Noise Cancelling Headphones',
                'price' => 1500000,
                'description' => 'Over-ear Bluetooth headphones with active noise cancellation.',
                'image_url' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
                'category' => 'Elektronik',
                'stock' => 2,
            ],
            [
                'name' => 'Mechanical Gaming Keyboard',
                'price' => 850000,
                'description' => 'RGB backlit mechanical keyboard with tactile blue switches.',
                'image_url' => 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
                'category' => 'Elektronik',
                'stock' => 8,
            ],
            [
                'name' => 'Smart Watch Series X',
                'price' => 2100000,
                'description' => 'Fitness tracking smartwatch with AMOLED display and heart rate sensor.',
                'image_url' => 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80',
                'category' => 'Elektronik',
                'stock' => 3,
            ],
            [
                'name' => 'Jaket Denim Premium',
                'price' => 450000,
                'description' => 'Jaket denim kasual dengan bahan berkualitas tinggi dan potongan modern.',
                'image_url' => 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80',
                'category' => 'Fashion',
                'stock' => 12,
            ],
            [
                'name' => 'Kaos Oversize Minimalis',
                'price' => 125000,
                'description' => 'Kaos katun combed 24s dengan potongan oversize nyaman seharian.',
                'image_url' => 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&q=80',
                'category' => 'Fashion',
                'stock' => 25,
            ],
            [
                'name' => 'Sepatu Sneaker Classic',
                'price' => 699000,
                'description' => 'Sepatu sneaker kulit sintetis dengan desain klasik serbaguna.',
                'image_url' => 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80',
                'category' => 'Fashion',
                'stock' => 7,
            ],
            [
                'name' => 'Kacamata Hitam Polarized',
                'price' => 195000,
                'description' => 'Kacamata hitam anti UV400 dengan bingkai ringan dan kokoh.',
                'image_url' => 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80',
                'category' => 'Aksesoris',
                'stock' => 20,
            ],
            [
                'name' => 'Dompet Kulit Pria',
                'price' => 275000,
                'description' => 'Dompet lipat dua dari kulit asli dengan slot kartu lengkap.',
                'image_url' => 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80',
                'category' => 'Aksesoris',
                'stock' => 10,
            ],
            [
                'name' => 'Ransel Laptop Waterproof',
                'price' => 380000,
                'description' => 'Tas ransel kompartemen laptop 15.6 inci tahan air.',
                'image_url' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
                'category' => 'Aksesoris',
                'stock' => 14,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
