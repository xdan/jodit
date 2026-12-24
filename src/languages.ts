/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:langs/README.md]]
 * @packageDocumentation
 * @module langs
 */

// @ts-nocheck

import type { IDictionary } from 'jodit/types';
import { isArray } from 'jodit/core/helpers/checker/is-array';
import { isPlainObject } from 'jodit/core/helpers/checker/is-plain-object';

import ar from 'jodit/langs/ar';
import az from 'jodit/langs/az';
import cs_cz from 'jodit/langs/cs_cz';
import de from 'jodit/langs/de';
import en from 'jodit/langs/en';
import es from 'jodit/langs/es';
import fa from 'jodit/langs/fa';
import fi from 'jodit/langs/fi';
import fr from 'jodit/langs/fr';
import he from 'jodit/langs/he';
import hu from 'jodit/langs/hu';
import id from 'jodit/langs/id';
import it from 'jodit/langs/it';
import ja from 'jodit/langs/ja';
import keys from 'jodit/langs/keys';
import ko from 'jodit/langs/ko';
import mn from 'jodit/langs/mn';
import nl from 'jodit/langs/nl';
import no from 'jodit/langs/no';
import pl from 'jodit/langs/pl';
import pt_br from 'jodit/langs/pt_br';
import ru from 'jodit/langs/ru';
import sk from 'jodit/langs/sk';
import sv from 'jodit/langs/sv';
import tr from 'jodit/langs/tr';
import ua from 'jodit/langs/ua';
import vi from 'jodit/langs/vi';
import zh_cn from 'jodit/langs/zh_cn';
import zh_tw from 'jodit/langs/zh_tw';

let exp: IDictionary<IDictionary<string>> = {};

exp = {
	ar,
	az,
	cs_cz,
	de,
	en,
	es,
	fa,
	fi,
	fr,
	he,
	hu,
	id,
	it,
	ja,
	ko,
	mn,
	nl,
	no,
	pl,
	pt_br,
	ru,
	sk,
	sv,
	tr,
	ua,
	vi,
	zh_cn,
	zh_tw
};

/* Unpack array to hash */
// Unwrap a module (`default` is the dictionary or the packed array), but keep a dictionary whose `default` is a translation (`no.js`)
const get = (value: IDictionary): IDictionary =>
		value
			? isArray(value.default) || isPlainObject(value.default)
				? value.default
				: value
			: {},
	hashLang: IDictionary = {};

if (isArray(get(keys))) {
	get(keys).forEach((key: string, index: number) => {
		hashLang[index] = key;
	});
}

Object.keys(exp).forEach((lang: string) => {
	const list: unknown = get(exp[lang]);

	if (isArray(list)) {
		exp[lang] = {};

		list.forEach((value: string, index: number) => {
			exp[lang][hashLang[index]] = value;
		});
	} else {
		exp[lang] = list as IDictionary;
	}
});

export default exp;
