import { Card } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';

const TxtRecordCard = (props: {
  data: { domain: string; records: string[] };
  title: string;
  actionButtons: any;
}): JSX.Element => {
  const { domain, records } = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="查询域名" plaintext={domain} />
      <Row lbl="TXT 记录数" val={records.length} term="txt-record" />
      {records.map((value, index) => (
        <Row key={index} lbl={`记录 ${index + 1}`} plaintext={value || '（空字符串）'} />
      ))}
      {!records.length && <p>本次未查到 TXT 记录，请核对服务商指定的完整主机名。</p>}
    </Card>
  );
};
export default TxtRecordCard;
