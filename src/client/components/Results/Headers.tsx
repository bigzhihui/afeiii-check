import { Card } from 'client/components/Form/Card';
import Row, { type RowProps } from 'client/components/Form/Row';
import type { ReactNode } from 'react';
import { LEAK_HEADERS } from 'client/analysis/rules/headers';

const HeadersCard = (props: {
  data: any;
  title: string;
  actionButtons: ReactNode;
}): JSX.Element => {
  const headers = props.data.headers || props.data;
  const common = [
    'x-robots-tag',
    'content-type',
    'cache-control',
    'expires',
    'etag',
    'last-modified',
  ];
  const names = [
    ...common.filter((key) => key in headers),
    ...Object.keys(headers)
      .filter((key) => !common.includes(key))
      .sort(),
  ];
  return (
    <Card heading={props.title} styles="grid-row: span 2;" actionButtons={props.actionButtons}>
      {props.data.pageUrl && <Row lbl="最终网址" plaintext={props.data.pageUrl} />}
      {props.data.statusCode && <Row lbl="最终状态码" val={props.data.statusCode} />}
      {names.map((header) => {
        const val = headers[header];
        const leak: RowProps = LEAK_HEADERS.includes(header)
          ? { status: 'info', term: 'server-disclosure' }
          : {};
        const value = Array.isArray(val) ? val.join('\n') : String(val);
        return (
          <Row
            key={header}
            lbl={header}
            {...(leak.status ? { val: value, ...leak } : { plaintext: value })}
          />
        );
      })}
    </Card>
  );
};

export default HeadersCard;
