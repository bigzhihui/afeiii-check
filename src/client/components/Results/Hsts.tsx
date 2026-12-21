import { Card } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';
import { parseHsts } from '../../../../api/_common/hsts.js';
const HstsCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const { pageUrl, statusCode, hstsHeader, message } = props.data;
  const { valid, maxAge, includeSubDomains, preload } = parseHsts(hstsHeader || '');
  const state = !hstsHeader ? '未返回' : !valid ? '格式异常' : maxAge ? '启用' : '停用';
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="首次 HTTPS 响应" plaintext={pageUrl} />
      <Row lbl="状态码" val={statusCode} />
      <Row lbl="本次 HSTS 声明" val={state} term="strict-transport-security" />
      {hstsHeader && <Row lbl="原始标头" plaintext={hstsHeader} />}
      {valid && <Row lbl="有效期" val={`${maxAge} 秒`} term="hsts-max-age" />}
      {valid && maxAge > 0 && (
        <>
          <Row
            lbl="包含子域名"
            val={includeSubDomains ? '是' : '否'}
            term="hsts-include-subdomains"
          />
          <Row lbl="声明 preload" val={preload ? '是' : '否'} term="hsts-preload" />
        </>
      )}
      <p>{message}</p>
    </Card>
  );
};
export default HstsCard;
