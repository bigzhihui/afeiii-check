import { Card } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';
import { fromFinding } from 'client/components/misc/Icon';
import { checkResponseTime, statusLabel } from 'client/analysis/rules/status';

const STEPS = [
  ['dns', 'DNS 查询'],
  ['connect', 'TCP 连接'],
  ['tls', 'TLS 握手'],
  ['wait', '等待首字节'],
  ['download', '下载'],
];

const ServerStatusCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const serverStatus = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="首次响应" val={statusLabel(serverStatus.responseCode)} />
      <Row lbl="状态码" val={serverStatus.responseCode} />
      {serverStatus.responseCode >= 300 && serverStatus.responseCode < 400 && (
        <p>这里只测第一跳。如需查看后续地址，请使用跳转链检测。</p>
      )}
      {Number.isFinite(serverStatus.responseTime) && (
        <Row
          lbl="响应耗时"
          val={`${Math.round(serverStatus.responseTime)}ms`}
          term="response-time"
          {...fromFinding(checkResponseTime(serverStatus.responseTime))}
        />
      )}
      {STEPS.map(
        ([key, label]) =>
          Number.isFinite(serverStatus.timings?.[key]) && (
            <Row key={key} lbl={label} val={`${serverStatus.timings[key]}ms`} />
          ),
      )}
    </Card>
  );
};

export default ServerStatusCard;
