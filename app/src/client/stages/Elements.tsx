import { DesignPreview } from '../components/DesignPreview';
import { ChoiceField, ImageInput, TextField } from '../components/Fields';
import type { StageProps } from '../types';

export function ElementsStage({ step, values, update, imageEnabled, onImage }: StageProps) {
  return <>
    {imageEnabled && <DesignPreview/>}
    {step.fields.map(field => field.kind === 'choice' ? <ChoiceField key={field.id} field={field} value={values[field.id]} update={update}/> : <div key={field.id} className={field.id === 'feedback' ? 'feedback-field' : 'field'} hidden={field.id === 'feedback' && values.decision !== 'change'}><label htmlFor={field.id}>{field.label}</label><TextField field={field} value={values[field.id] || ''} update={update}/>{field.id === 'feedback' && <ImageInput enabled={imageEnabled} onImage={onImage}/>}</div>)}
  </>;
}
