import { ORDER_STATUS_COLORS } from "@/constants/admin";

// 주문 상태 글자 (상태마다 색이 다름)
export default function OrderStatusText({ status }: { status: string }) {
  return <span className={ORDER_STATUS_COLORS[status]}>{status}</span>;
}
