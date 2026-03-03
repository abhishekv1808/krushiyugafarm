"use client";

import { useCart } from "@/context/CartContext";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { FaTrash, FaMinus, FaPlus, FaArrowLeft } from "react-icons/fa";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartTotal, cartCount } =
    useCart();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm max-w-md w-full">
          <div className="text-6xl mb-6">🛒</div>
          <h1 className="text-2xl font-bold text-dark mb-2 font-heading">
            Your Cart is Empty
          </h1>
          <p className="text-gray-500 mb-8">
            Looks like you haven't added any farm fresh products yet.
          </p>
          <Link href="/products">
            <Button fullWidth size="lg">
              Start Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-dark mb-8 font-heading">
          Shopping Cart ({cartCount} Items)
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items List */}
          <div className="flex-grow">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-100 text-sm font-bold text-gray-600 uppercase tracking-wide">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>
              <div className="divide-y divide-gray-100">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 md:p-6 flex flex-col md:grid md:grid-cols-12 gap-4 items-center"
                  >
                    {/* Product Info */}
                    <div className="col-span-6 flex items-center gap-4 w-full">
                      <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 border border-gray-100 overflow-hidden">
                        {item.imageUrl && item.imageUrl.startsWith("http") ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover"/>
                        ) : (
                          <span className="text-4xl">
                            {item.imageUrl || "📦"}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-dark text-lg">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-500">{item.weight}</p>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 text-sm flex items-center gap-1 mt-2 hover:text-red-700 transition-colors"
                        >
                          <FaTrash className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="col-span-2 text-center w-full md:w-auto flex justify-between md:block">
                      <span className="md:hidden text-gray-500 font-medium">
                        Price:
                      </span>
                      <span className="font-bold text-gray-700">
                        ₹{item.price.toFixed(2)}
                      </span>
                    </div>

                    {/* Quantity */}
                    <div className="col-span-2 flex justify-center w-full md:w-auto">
                      <div className="flex items-center border border-gray-200 rounded-lg bg-white">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 rounded-l-lg transition-colors"
                        >
                          <FaMinus className="w-3 h-3" />
                        </button>
                        <span className="w-10 text-center font-bold text-dark text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 rounded-r-lg transition-colors"
                        >
                          <FaPlus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="col-span-2 text-right w-full md:w-auto flex justify-between md:block mt-2 md:mt-0 pt-2 md:pt-0 border-t md:border-0 border-gray-100">
                      <span className="md:hidden text-gray-500 font-medium">
                        Total:
                      </span>
                      <span className="font-bold text-primary text-lg">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-primary font-bold hover:underline">
                <FaArrowLeft /> Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-96 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-dark mb-6 font-heading">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
                <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                  <span className="font-bold text-dark text-lg">Total</span>
                  <span className="font-bold text-primary text-2xl">
                    ₹{cartTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <Link href="/checkout">
                <Button
                  fullWidth
                  size="lg"
                  className="shadow-md hover:shadow-lg transform transition-all active:scale-95"
                >
                  Proceed to Checkout
                </Button>
              </Link>

              <div className="mt-4 text-center">
                <p className="text-xs text-gray-400">
                  Secure Checkout • 100% Fresh Guarantee
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
