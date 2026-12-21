import { Card, Note } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';
import caaRecords from 'client/analysis/rules/caa-records';

const CaaRecordsCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const { hostname, domain, records = [] } = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="查询域名" plaintext={hostname} />
      {!!records.length && <Row lbl="查到记录的域名" plaintext={domain} />}
      <Row lbl="CAA 记录数" val={records.length} term="caa" />
      {caaRecords(props.data).map((row) => (
        <p key={row.title}>
          {row.title}
          {row.detail && ` · ${row.detail}`}
        </p>
      ))}
      {records.map((r: any, i: number) => (
        <Row
          key={i}
          lbl={r.tag + (r.critical ? '（关键记录）' : '')}
          plaintext={r.value || '（空值）'}
        />
      ))}
      <Note>以上按签发字段分组。还需核对参数、关键标记和机构要求，无法据此确认实际签发结果。</Note>
    </Card>
  );
};
export default CaaRecordsCard;
