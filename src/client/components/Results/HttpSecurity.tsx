import { Card } from 'client/components/Form/Card';
import Row, { type RowProps } from 'client/components/Form/Row';
import { fromFindings } from 'client/components/misc/Icon';
import { HEADERS, checkHeader, hasFrameAncestors } from 'client/analysis/rules/http-security';
import type { TermId } from '@/data/glossary';

const cardStyles = `
  span.lbl { flex: 1 1 auto !important; white-space: normal !important; overflow-wrap: anywhere; }
  span.val > span { white-space: normal !important; overflow-wrap: anywhere; }
  span.val { flex: 1 1 auto !important; max-width: none !important; }
`;

// The glossary term behind each header
const TERMS: Record<string, TermId> = {
  contentSecurityPolicy: 'content-security-policy',
  strictTransportPolicy: 'strict-transport-security',
  xContentTypeOptions: 'x-content-type-options',
  xFrameOptions: 'x-frame-options',
  referrerPolicy: 'referrer-policy',
  permissionsPolicy: 'permissions-policy',
  crossOriginOpenerPolicy: 'cross-origin-opener-policy',
  crossOriginResourcePolicy: 'cross-origin-resource-policy',
  crossOriginEmbedderPolicy: 'cross-origin-embedder-policy',
  xXSSProtection: 'x-xss-protection',
};

// A header's value, with the status and any problems from its findings
const showHeader = (d: any, key: string): RowProps => ({
  val: d[key] || (key === 'xFrameOptions' && hasFrameAncestors(d) ? '由 CSP 配置' : '未设置'),
  term: TERMS[key],
  ...(d.statusCode >= 400 ? {} : fromFindings(checkHeader(d, key))),
});

const HttpSecurityCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const d = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons} styles={cardStyles}>
      <Row lbl="最终页面" plaintext={d.pageUrl} />
      <Row lbl="最终状态码" val={d.statusCode} />
      {d.statusCode >= 400 && <p>以下是错误页面收到的响应头，请用正常页面复查。</p>}
      {d.reportOnly && (
        <>
          <Row lbl="CSP 仅报告策略" plaintext={d.reportOnly} />
          <p>仅报告策略不会强制拦截资源。实际执行的策略请看 Content-Security-Policy。</p>
        </>
      )}
      {Object.entries(HEADERS).map(
        ([key, label]) =>
          (d[key] || key !== 'xXSSProtection') && (
            <Row key={key} lbl={label} {...showHeader(d, key)} />
          ),
      )}
    </Card>
  );
};

export default HttpSecurityCard;
