import Image from "next/image";
import Link from "next/link";
import type { ItemView } from "@/lib/items";
import { SaveButton } from "./save-button";
interface ItemCardProps {
  item: ItemView;
  saved?: boolean;
  loggedIn?: boolean;
}
export function ItemCard({
  item,
  saved = false,
  loggedIn = false,
}: ItemCardProps) {
  return (
    <article className="item-card min-w-0">
      <div className="item-image">
        <Link href={`/items/${item.id}`} aria-label={`View ${item.title}`}>
          <Image
            src={item.image}
            alt={item.title}
            width={320}
            height={280}
            unoptimized={item.image.startsWith("/api/")}
          />
        </Link>
        <span className={`badge ${item.status.toLowerCase()}`}>
          {item.status}
        </span>
        <SaveButton
          id={item.id}
          title={item.title}
          active={saved}
          loggedIn={loggedIn}
          compact
        />
      </div>
      <div className="item-content">
        <span className="category">{item.category.name}</span>
        <h3>
          <Link href={`/items/${item.id}`}>{item.title}</Link>
        </h3>
        <p className="location">⌖ {item.location}</p>
        <div className="card-bottom">
          <time dateTime={item.date}>{item.date}</time>
          <Link href={`/items/${item.id}`}>View details ↗</Link>
        </div>
      </div>
    </article>
  );
}
