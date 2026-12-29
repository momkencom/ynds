import { useId, useState, type ChangeEvent } from "react";
import { EmptyState } from "./empty-state";

export interface GovernmentService {
  id: string;
  title: string;
  description: string;
  href: string;
  category: string;
  keywords?: readonly string[];
}

export interface ServiceCatalogProps {
  services: readonly GovernmentService[];
  title?: string;
  viewServiceLabel?: string;
  searchLabel?: string;
  searchPlaceholder?: string;
  categoryLabel?: string;
  allCategoriesLabel?: string;
  resultsLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

function normalizeSearchText(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase();
}

export function ServiceCatalog({
  services,
  title = "Available services",
  viewServiceLabel = "View service",
  searchLabel = "Search services",
  searchPlaceholder = "Search by service name or keyword",
  categoryLabel = "Category",
  allCategoriesLabel = "All categories",
  resultsLabel = "services",
  emptyTitle = "No services found",
  emptyDescription = "Try another search term or choose a different category.",
  className,
}: ServiceCatalogProps) {
  const headingId = useId();
  const searchId = useId();
  const categoryId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(services.map((service) => service.category).filter(Boolean))];
  const normalizedQuery = normalizeSearchText(query);

  const filteredServices = services.filter((service) => {
    if (category && service.category !== category) return false;
    if (!normalizedQuery) return true;

    const searchableText = normalizeSearchText([
      service.title,
      service.description,
      service.category,
      ...(service.keywords ?? []),
    ].join(" "));
    return searchableText.includes(normalizedQuery);
  });

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
  }

  function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    setCategory(event.currentTarget.value);
  }

  return (
    <section className={["ynds-service-catalog", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h2 className="ynds-service-catalog__heading" id={headingId}>{title}</h2>
      <div className="ynds-service-catalog__filters">
        <div className="ynds-service-catalog__field">
          <label htmlFor={searchId}>{searchLabel}</label>
          <input
            id={searchId}
            className="ynds-input"
            type="search"
            value={query}
            onChange={handleSearchChange}
            placeholder={searchPlaceholder}
          />
        </div>
        <div className="ynds-service-catalog__field">
          <label htmlFor={categoryId}>{categoryLabel}</label>
          <select id={categoryId} className="ynds-select" value={category} onChange={handleCategoryChange}>
            <option value="">{allCategoriesLabel}</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      </div>

      <p className="ynds-service-catalog__count" aria-live="polite" aria-atomic="true">
        {filteredServices.length} {resultsLabel}
      </p>

      {filteredServices.length > 0 ? (
        <ul className="ynds-service-catalog__list">
          {filteredServices.map((service) => (
            <li key={service.id}>
              <a className="ynds-service-catalog__card" href={service.href}>
                <span className="ynds-service-catalog__category">{service.category}</span>
                <h2>{service.title}</h2>
                <p>{service.description}</p>
                <span className="ynds-service-catalog__link-label">{viewServiceLabel}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}
    </section>
  );
}
