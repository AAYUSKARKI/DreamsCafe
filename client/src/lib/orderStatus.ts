import { Bike, ChefHat, CircleCheck, Clock, Home, XCircle, type LucideIcon } from 'lucide-react';
import type { OrderStatus } from '../types';

interface StatusInfo {
  label: string;
  headline: string;
  message: string;
  Icon: LucideIcon;
}

export const STATUS: Record<OrderStatus, StatusInfo> = {
  PENDING: { label: 'Order sent', headline: 'Waiting for the cafe', message: 'We have your order and will confirm it shortly.', Icon: Clock },
  CONFIRMED: { label: 'Confirmed', headline: 'Order confirmed', message: 'The kitchen has your order.', Icon: CircleCheck },
  PREPARING: { label: 'Cooking', headline: 'Your food is cooking', message: 'Being made fresh for you.', Icon: ChefHat },
  ON_THE_WAY: { label: 'On the way', headline: 'On the way to you', message: 'Keep your phone close for the rider.', Icon: Bike },
  COMPLETED: { label: 'Delivered', headline: 'Delivered. Enjoy!', message: 'Thank you for ordering from Dreams Cafe.', Icon: Home },
  CANCELLED: { label: 'Cancelled', headline: 'Order cancelled', message: 'This order will not be delivered.', Icon: XCircle },
};

// The path a delivery follows, in order
export const STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'ON_THE_WAY', 'COMPLETED'];

export const isActive = (status: OrderStatus) => status !== 'COMPLETED' && status !== 'CANCELLED';