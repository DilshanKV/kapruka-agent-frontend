import type { Component } from "@/lib/types";
import ProductList from "./cards/ProductList";
import ProductDetail from "./cards/ProductDetail";
import OrderFormPrompt from "./cards/OrderFormPrompt";
import AddToCartPrompt from "./cards/AddToCartPrompt";
import ClearCartPrompt from "./cards/ClearCartPrompt";
import CategoryList from "./cards/CategoryList";
import CityList from "./cards/CityList";
import DeliveryInfo from "./cards/DeliveryInfo";
import Checkout from "./cards/Checkout";
import OrderStatus from "./cards/OrderStatus";

export default function ComponentRenderer({
  component,
}: {
  component: Component;
}) {
  switch (component.type) {
    case "product_list":
      return (
        <ProductList
          items={component.items}
          next_cursor={component.next_cursor}
          applied_filters={component.applied_filters}
        />
      );
    case "product_detail":
      return <ProductDetail item={component.item} />;
    case "order_form":
      return <OrderFormPrompt />;
    case "add_to_cart":
      return <AddToCartPrompt items={component.items} />;
    case "clear_cart":
      return <ClearCartPrompt />;
    case "category_list":
      return <CategoryList items={component.items} />;
    case "city_list":
      return <CityList items={component.items} />;
    case "delivery_info":
      return <DeliveryInfo {...component} />;
    case "checkout":
      return <Checkout {...component} />;
    case "order_status":
      return <OrderStatus {...component} />;
    default:
      // Forward-compatible: ignore unknown component types.
      return null;
  }
}
