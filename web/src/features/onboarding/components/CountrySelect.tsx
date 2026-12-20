import { matchCountries } from "../../../lib/countries";
import { SearchSelect } from "./SearchSelect";

type Props = {
  name: string;
  label: string;
  error?: string;
  defaultValue?: string;
};

export function CountrySelect(props: Props) {
  return <SearchSelect {...props} emptyText="No country found" search={matchCountries} />;
}
