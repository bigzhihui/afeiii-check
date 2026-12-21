import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { scanAddress } from 'client/utils/address-type-checker';
import { useLocation, useParams } from 'react-router';
import styled from '@emotion/styled';
import { ToastContainer } from 'react-toastify';

import colors from 'client/styles/colors';
import Modal from 'client/components/Form/Modal';
import Loader from 'client/components/misc/Loader';
import ErrorBoundary from 'client/components/misc/ErrorBoundary';
import DocContent from 'client/components/misc/DocContent';
import ProgressBar, {
  type LoadingJob,
  type LoadingState,
} from 'client/components/misc/ProgressBar';
import ActionButtons from 'client/components/misc/ActionButtons';
import AdditionalResources from 'client/components/misc/AdditionalResources';
import AdvisoryPanel from 'client/components/misc/AdvisoryPanel';
import NoResults from 'client/components/misc/NoResults';
import ResultsMasonryGrid from 'client/components/misc/ResultsMasonryGrid';
import ViewRaw from 'client/components/misc/ViewRaw';

import { determineAddressType, type AddressType } from 'client/utils/address-type-checker';
import { hasData } from 'client/utils/result-processor';
import keys from 'client/utils/get-keys';
import useJobs from 'client/hooks/useJobs';
import { isCategory } from '@/data/categories';
import { checks, isCheck } from '@/data/checks';
import { reportFailure } from 'client/jobs/report';
import { jobsFor, cardsFor } from 'client/jobs/registry';
import { runAnalysis } from 'client/analysis/registry';

const ResultsOuter = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ResultsContent = styled.section`
  width: var(--page-width);
  margin: 0 auto;
  @keyframes cardFlash {
    0%,
    30% {
      outline: 2px solid ${colors.primary};
      outline-offset: 4px;
    }
    100% {
      outline: 2px solid transparent;
      outline-offset: 4px;
    }
  }
  .flash > section {
    animation: cardFlash 1.2s ease-out;
    border-radius: 4px;
  }
`;

const makeActionButtons = (title: string, refresh: () => void, showInfo: () => void): ReactNode => (
  <ActionButtons
    actions={[
      { label: `查看${title}说明`, onClick: showInfo, icon: 'ⓘ' },
      { label: `重新检测${title}`, onClick: refresh, icon: '↻' },
    ]}
  />
);

const Results = (props: { address?: string }): JSX.Element => {
  const { urlToScan, tool = 'check' } = useParams();
  const { hash } = useLocation();
  const address = props.address || scanAddress(tool, urlToScan || '', hash);
  const addressType: AddressType = useMemo(
    () => (address ? determineAddressType(address) : 'err'),
    [address],
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState<ReactNode>(<></>);

  // Optional category or check in the path narrows the scan, unknown values fall back to everything
  const category = isCategory(tool) ? tool : undefined;
  const check = isCheck(tool) ? tool : undefined;
  const activeJobs = useMemo(() => jobsFor({ category, check }), [category, check]);
  const activeCards = useMemo(() => cardsFor({ category, check }), [category, check]);

  const { state: jobsState, retry } = useJobs(address, addressType, activeJobs);

  // Shape useJobs state for the existing ProgressBar contract
  const loadingJobs: LoadingJob[] = useMemo(
    () =>
      activeCards.map(({ card: { id, title } }) => {
        const e = jobsState[id] || { state: 'loading' as LoadingState };
        return {
          id,
          name: title,
          state: e.state,
          error: e.error,
          timeTaken: e.timeTaken,
          retry: id === 'get-ip' && addressType !== 'url' ? undefined : () => retry(id),
        };
      }),
    [jobsState, retry, activeCards, addressType],
  );

  // Expose successful job results on window.webCheck for debugging
  useEffect(() => {
    (window as any).webCheck = {};
  }, [address]);
  useEffect(() => {
    const w = (window as any).webCheck;
    if (!w) return;
    Object.entries(jobsState).forEach(([id, entry]) => {
      if (entry?.state === 'success' && entry.raw !== undefined) {
        w[id] = entry.raw;
      }
    });
  }, [jobsState]);

  const showInfo = (id: string) => {
    setModalContent(DocContent(id));
    setModalOpen(true);
  };

  const showErrorModal = (content: ReactNode) => {
    setModalContent(content);
    setModalOpen(true);
  };

  // Resolve each card's data, applying picker and falling back when needed
  const renderable = activeCards.map(({ jobId, card }) => {
    const entry = jobsState[card.id];
    const raw = entry?.raw;
    let data = raw && card.pick ? card.pick(raw) : raw;
    if (!hasData(data) && card.fallback) data = card.fallback(jobsState);
    return { jobId, card, data, entry };
  });

  const cardsToShow = renderable.filter(({ data, entry }) => hasData(data) && !entry?.error);

  const findings = useMemo(() => runAnalysis(jobsState), [jobsState]);

  // Show the loader until the first few checks have settled
  const settled = loadingJobs.filter((j) => j.state !== 'loading').length;
  const loading = settled < Math.min(35, loadingJobs.length);

  const failure = reportFailure(jobsState);
  const errorKind = keys.disableEverything
    ? 'disabled'
    : addressType === 'err'
      ? 'invalid'
      : failure?.kind;

  const jumpToCard = (id: string) => {
    const el = document.getElementById(`card-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
    window.setTimeout(() => el.classList.remove('flash'), 1300);
  };

  return (
    <ResultsOuter>
      {address.includes('://') && (
        <p style={{ overflowWrap: 'anywhere' }}>本次检测网址　{address}</p>
      )}
      {errorKind && <NoResults kind={errorKind} address={address} error={failure?.error} />}
      <ProgressBar loadStatus={loadingJobs} showModal={showErrorModal} showJobDocs={showInfo} />
      <Loader show={loading} jobs={loadingJobs} />
      {!errorKind && (
        <>
          <AdvisoryPanel findings={findings} onJumpTo={jumpToCard} />
          <ResultsContent>
            <ResultsMasonryGrid minColWidth={336}>
              {cardsToShow.map(({ card, data }) => (
                <div id={`card-${card.id}`} key={`eb-${card.id}`}>
                  <ErrorBoundary title={card.title}>
                    <card.Component
                      key={card.id}
                      data={data}
                      title={card.title}
                      actionButtons={makeActionButtons(
                        card.title,
                        () => retry(card.id),
                        () => showInfo(card.id),
                      )}
                    />
                  </ErrorBoundary>
                </div>
              ))}
            </ResultsMasonryGrid>
          </ResultsContent>
          {!loading && (
            <ViewRaw
              everything={renderable.map((r) => ({
                id: r.card.id,
                title: r.card.title,
                result: r.data,
              }))}
            />
          )}
        </>
      )}
      {!loading && (
        <AdditionalResources
          url={urlToScan || address}
          categories={check ? checks[check].categories : category && [category]}
        />
      )}

      <Modal isOpen={modalOpen} closeModal={() => setModalOpen(false)}>
        {modalContent}
      </Modal>
      <ToastContainer
        limit={3}
        draggablePercent={60}
        autoClose={2500}
        theme="dark"
        position="bottom-right"
      />
    </ResultsOuter>
  );
};

export default Results;
