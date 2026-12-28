import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import './Skeletons.css'

const DEFAULT_THEME = {
  baseColor: 'var(--skeleton-base)',
  highlightColor: 'var(--skeleton-highlight)',
}

const ON_DARK_THEME = {
  baseColor: 'var(--skeleton-on-dark-base)',
  highlightColor: 'var(--skeleton-on-dark-highlight)',
}

export function TotalCardSkeleton() {
  return (
    <SkeletonTheme {...ON_DARK_THEME}>
      <div className="total-card__top" aria-hidden="true">
        <span className="total-card__label total-card__label--skeleton">
          <Skeleton width={128} height={12} borderRadius={6} />
        </span>
        <span className="total-card__badge total-card__badge--skeleton">
          <Skeleton width={68} height={20} borderRadius={999} />
        </span>
      </div>
      <div className="total-card__amount total-card__amount--skeleton" aria-hidden="true">
        <Skeleton width="58%" height={46} borderRadius={10} />
      </div>
      <div className="total-card__hint total-card__hint--skeleton" aria-hidden="true">
        <Skeleton width="76%" height={13} borderRadius={6} />
      </div>
    </SkeletonTheme>
  )
}

export function HomeListSkeleton({ rows = 5 }) {
  return (
    <div className="home-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Cargando tus deudores…</span>
      <SkeletonTheme {...DEFAULT_THEME}>
        <div className="home-toolbar home-toolbar--skeleton" aria-hidden="true">
          <div className="search search--skeleton">
            <Skeleton height={48} borderRadius={14} />
          </div>
          <div className="filters filters--skeleton">
            <Skeleton width={72} height={34} borderRadius={999} />
            <Skeleton width={98} height={34} borderRadius={999} />
            <Skeleton width={84} height={34} borderRadius={999} />
          </div>
        </div>

        <ul className="debtor-list debtor-list--skeleton" aria-hidden="true">
          {Array.from({ length: rows }, (_, index) => (
            <li key={index}>
              <div className="debtor-row debtor-row--skeleton">
                <span className="debtor-skeleton__avatar">
                  <Skeleton width="100%" height="100%" borderRadius={14} />
                </span>
                <span className="debtor-row__content">
                  <Skeleton width={132} height={15} borderRadius={6} />
                  <Skeleton width={88} height={11} borderRadius={6} />
                </span>
                <span className="debtor-row__balance">
                  <Skeleton width={72} height={15} borderRadius={6} />
                  <Skeleton width={54} height={18} borderRadius={999} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      </SkeletonTheme>
    </div>
  )
}

export function DebtorDetailSkeleton() {
  return (
    <div className="detail-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Cargando deudor…</span>
      <SkeletonTheme {...DEFAULT_THEME}>
        <div className="detail-layout detail-layout--skeleton" aria-hidden="true">
          <aside className="detail-sidebar">
            <section className="profile profile--skeleton">
              <span className="detail-skeleton__avatar">
                <Skeleton width="100%" height="100%" borderRadius={20} />
              </span>
              <div className="profile__info">
                <div className="profile__name profile__name--skeleton">
                  <Skeleton width={172} height={32} borderRadius={8} />
                </div>
                <div className="profile__contact profile__contact--skeleton">
                  <Skeleton width={116} height={12} borderRadius={6} />
                </div>
              </div>
            </section>

            <section className="balance-panel balance-panel--skeleton">
              <div className="balance-panel__top">
                <Skeleton width={112} height={12} borderRadius={6} />
                <Skeleton width={68} height={20} borderRadius={999} />
              </div>
              <div className="balance-panel__amount balance-panel__amount--skeleton">
                <Skeleton width="58%" height={44} borderRadius={10} />
              </div>
              <div className="balance-panel__hint balance-panel__hint--skeleton">
                <Skeleton width="72%" height={12} borderRadius={6} />
              </div>
            </section>

            <div className="detail-actions detail-actions--skeleton">
              <Skeleton height={48} borderRadius={14} />
              <Skeleton height={48} borderRadius={14} />
            </div>
          </aside>

          <section className="history">
            <div className="section-heading section-heading--skeleton">
              <Skeleton width={96} height={24} borderRadius={8} />
              <Skeleton width={76} height={12} borderRadius={6} />
            </div>
            <div className="tx-list tx-list--skeleton">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="tx tx--skeleton" key={index}>
                  <span className="tx-skeleton__icon">
                    <Skeleton width="100%" height="100%" borderRadius={11} />
                  </span>
                  <div className="tx__content">
                    <div className="tx__meta tx__meta--skeleton">
                      <Skeleton width={64} height={11} borderRadius={6} />
                      <Skeleton width={52} height={10} borderRadius={6} />
                    </div>
                    <div className="tx__reason tx__reason--skeleton">
                      <Skeleton width={120} height={12} borderRadius={6} />
                    </div>
                  </div>
                  <div className="tx__side">
                    <Skeleton width={62} height={13} borderRadius={6} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </SkeletonTheme>
    </div>
  )
}
