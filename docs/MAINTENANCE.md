# Guía de mantenimiento de NetWageTax

Esta guía explica cómo trabajar en la web, publicarla y mantener al día las cifras fiscales sin ayuda.
Está pensada para alguien que está aprendiendo: cada paso dice qué archivo tocar, qué constante
cambiar y cómo comprobar que todo sigue bien.

Documentos relacionados:

- `docs/PENDING-UPDATES.md`: la lista viva de tareas de datos pendientes (en inglés). El calendario de
  la sección 4 la resume.
- `docs/DESIGN.md`: reglas de diseño (colores, tablas, tipografía).
- `SPEC.md`: especificación original de la calculadora de propinas y horas extra.
- `README.md`: descripción general del proyecto.
- `scripts/check-production.sh` (`npm run check:prod`): comprobaciones de producción (sección 2.3).
- `scripts/check-reference-cases.mjs` (`npm run check:ref`): los cuatro casos de referencia en la web
  real (secciones 2.3 y 2.4).

> **Regla de oro:** cualquier cifra fiscal que cambies tiene que venir de una fuente oficial (IRS,
> SSA, el departamento de hacienda del estado o el texto de la ley). Guarda el enlace en el código,
> junto al dato, como hacen los que ya están.

---

## 1. Trabajar en local

### 1.1 Lo que necesitas instalado

- **Node.js 22.12 o superior** (lo exige `package.json` en `engines`). Compruébalo con `node -v`.
- **Git** para Windows. Incluye **Git Bash**, la terminal en la que funcionan todos los comandos de
  esta guía. En VS Code: menú de la terminal → *Select Default Profile* → *Git Bash*.
- Un navegador (Chrome) para revisar las páginas.

### 1.2 Arrancar el proyecto

La primera vez, o cuando cambie `package.json`:

```sh
npm install
```

Para trabajar con recarga automática:

```sh
npm run dev
```

Abre <http://localhost:4321>. Cada vez que guardes un archivo, la página se actualiza. Para pararlo,
pulsa `Ctrl+C` en la terminal.

También puedes dejarlo en segundo plano (así lo indica `CLAUDE.md`):

```sh
npx astro dev --background   # arranca en segundo plano
npx astro dev status         # ¿está en marcha?
npx astro dev logs           # ver lo que ha escrito (añade --follow para seguirlo en directo)
npx astro dev stop           # pararlo
```

### 1.3 Las tres comprobaciones antes de publicar

Ejecútalas siempre, en este orden, antes de publicar:

```sh
npm test          # tests de la lógica de cálculo (Vitest)
npm run build     # genera la web estática en dist/
npx astro check   # revisa los tipos de TypeScript en todo el proyecto
```

Lo que tienes que ver:

| Comando | Resultado correcto |
| :-- | :-- |
| `npm test` | `Test Files  N passed` y `Tests  N passed`, sin ningún `failed` |
| `npm run build` | termina con `Complete!` |
| `npx astro check` | `0 errors` (los *hints* no importan) |

Para ver la versión final tal como se publicará:

```sh
npm run preview   # sirve dist/ en http://localhost:4321
```

### 1.4 Errores habituales y qué significan

| Mensaje (o síntoma) | Qué significa | Qué hacer |
| :-- | :-- | :-- |
| `npm WARN EBADENGINE Unsupported engine` o Astro no arranca | Tu versión de Node es anterior a 22.12 | Instala la versión LTS de Node desde nodejs.org y vuelve a ejecutar `npm install` |
| `npm install` falla al descargar `xlsx` | La librería de Excel se descarga de `cdn.sheetjs.com`, no de npm, y no hay conexión con ese servidor | Comprueba la conexión y repite `npm install` |
| `AssertionError: expected 1320 to be 1310` (u otros números) en `npm test` | Un cálculo ya no da lo que el test espera. El test indica el archivo y la línea | Si has cambiado una cifra fiscal a propósito, comprueba el resultado nuevo a mano con la fuente oficial y luego actualiza el número del test. Si no has cambiado nada fiscal, el error está en tu cambio: deshazlo |
| `error ts(2322): Type 'X' is not assignable to type 'Y'` en `astro check` | Error de tipos: pasas un dato de un tipo que no corresponde (por ejemplo, texto donde se espera un número) | Abre el archivo y la línea que indica y corrige el valor |
| `error ts(2304): Cannot find name 'X'` o `Could not resolve "./x"` | Falta un `import`, o el nombre o la ruta del archivo están mal escritos | Revisa la ortografía y la ruta del `import` |
| `Expected "}" but found ...` al hacer el build | Error de sintaxis: falta o sobra una llave, un paréntesis o una coma | Ve a la línea indicada. Suele estar justo antes de ella |
| `Port 4321 is in use, trying another one...` y la web sale en `localhost:4322` | Ya hay otro servidor en marcha (quizá en segundo plano) y Astro ha elegido otro puerto | Usa la dirección que indica la terminal, o para el otro servidor con `npx astro dev stop` |
| En el navegador: `_jsxDEV is not a function` y las calculadoras no responden | La caché de Vite del modo desarrollo se ha mezclado con la de producción | Para el servidor, borra la carpeta `node_modules/.vite-dev` y vuelve a arrancar |
| `warning: in the working copy of '...', LF will be replaced by CRLF` | Aviso de Git en Windows sobre los saltos de línea | No hace falta hacer nada |
| Un enlace interno da 308 o no funciona | La web usa barra final en todas las URL (`/state-taxes/texas/`) | Escribe siempre los enlaces internos terminados en `/` |

---

## 2. Cómo publicar

La web está en Vercel, enlazada al repositorio `github.com/jesus-dev39/NetWageTax`. **Cada `push` a
la rama `main` publica la web en netwagetax.com en unos 30 segundos.** No hay ningún otro paso: lo
que esté en `main` es lo que ve el mundo.

Por eso nunca se trabaja directamente en `main`: cada cambio se hace en una rama propia y se fusiona
cuando está comprobado.

### 2.1 Paso a paso

```sh
# 1. Parte de main actualizado
git checkout main
git pull

# 2. Crea una rama para el cambio (nombre corto y descriptivo)
git checkout -b update/2027-federal-figures

# 3. Haz los cambios y comprueba (sección 1.3)
npm test
npm run build
npx astro check

# 4. Guarda el cambio en la rama
git add -A
git status                      # revisa la lista: solo deben aparecer los archivos que querías tocar
git commit -m "data: 2027 federal brackets and standard deduction"

# 5. Fusiona en main, sin avance rápido para que quede un commit de merge
git checkout main
git merge --no-ff update/2027-federal-figures

# 6. Repite las comprobaciones ya en main
npm test
npm run build
npx astro check

# 7. Publica
git push origin main
```

Si `git merge` informa de un **conflicto**, Git marca en el archivo las dos versiones con
`<<<<<<<`, `=======` y `>>>>>>>`. Deja la versión correcta, borra las marcas, y ejecuta `git add` y
`git commit`.

### 2.2 Comprobar que el despliegue ya está en producción

Espera unos 30 segundos y busca en producción algo que hayas cambiado. Por ejemplo, el título de una
página:

```sh
curl -s https://netwagetax.com/state-taxes/texas/ | grep -o '<title>[^<]*'
```

Si todavía sale el texto antiguo, espera y repite. Justo después del despliegue, algunos servidores
de Vercel pueden servir la versión anterior durante unos segundos: antes de pensar que algo ha
fallado, vuelve a comprobarlo.

También puedes ver el estado del despliegue en vercel.com → proyecto → **Deployments**. El último
debe estar en *Ready*.

### 2.3 Comprobaciones en producción

**La forma rápida: un solo comando.** `scripts/check-production.sh` hace las comprobaciones a)–d) de
esta sección, comprueba `robots.txt` y el caso de referencia 1 de la portada (sección 2.4):

```sh
npm run check:prod
```

Funciona igual en Git Bash y en PowerShell, porque `scripts/run-bash.mjs` busca Git Bash por ti.
Tarda alrededor de un minuto, porque abre una a una todas las URL del sitemap. Al final dice:

- **`TODO OK`**: todo está bien.
- **`HA FALLADO (N):`** y debajo la lista de lo que ha fallado, por ejemplo
  `/state-taxes/texas/ devuelve 500 (se esperaba 200)`.

Para comprobar otra dirección (por ejemplo, un despliegue de vista previa de Vercel), pásala detrás
de `--`:

```sh
npm run check:prod -- https://otra-direccion.vercel.app
```

Los casos de referencia 2, 3 y 4 (las calculadoras) no se pueden comprobar con `curl` porque se
calculan en el navegador. Para eso está el segundo comando:

```sh
npm run check:ref
```

`scripts/check-reference-cases.mjs` abre un Chrome sin ventana, rellena la portada y las tres
calculadoras con los datos de la sección 2.4, como lo haría una persona, y lee la cifra del
resultado. Tarda unos 15 segundos. Igual que `check:prod`, termina con **`TODO OK`** o con
**`HA FALLADO (N):`** y la lista de casos que no dan la cifra esperada. Solo necesita Node y Chrome
instalado. Si Chrome no está en su ruta habitual, indícala con la variable `CHROME_PATH`
(`CHROME_PATH="/ruta/a/chrome" npm run check:ref` en Git Bash). Para otra dirección, también se
pasa detrás de `--`:

```sh
npm run check:ref -- https://otra-direccion.vercel.app
npm run check:ref -- http://localhost:4321     # con `npx astro preview` en marcha
```

Después de cada publicación, ejecuta los dos: `npm run check:prod` y `npm run check:ref`.

Si quieres entender qué hace el script, o te falla y quieres repetir una comprobación suelta, estos
son los comandos equivalentes:

**a) Páginas principales y archivos clave.** Todas deben dar `200`, salvo la página inexistente, que
debe dar `404`:

```sh
for p in / /tools/paycheck-calculator/ /tools/obbba-tax-calculator/ /tools/senior-deduction-calculator/ /tools/car-loan-interest-deduction-calculator/ /state-taxes/ /state-taxes/texas/ /ads.txt /robots.txt /sitemap-index.xml /no-existe/; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' "https://netwagetax.com$p") $p"
done
```

**b) Todas las URL del sitemap.** El comando solo muestra las que **no** dan 200, así que lo correcto
es que solo aparezca `fin`:

```sh
curl -s https://netwagetax.com/sitemap-0.xml | grep -o '<loc>[^<]*' | sed 's/<loc>//' | while read u; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' "$u") $u"
done | grep -v '^200'; echo fin
```

**c) La redirección antigua `/states`.** Debe acabar en `200 https://netwagetax.com/state-taxes/`:

```sh
curl -sL -o /dev/null -w '%{http_code} %{url_effective}\n' https://netwagetax.com/states
```

(Pasa por dos redirecciones 308: `/states` → `/states/` → `/state-taxes/`. Es lo normal.)

**d) `ads.txt` sin cambios.** Debe mostrar exactamente esta línea:

```sh
curl -s https://netwagetax.com/ads.txt
# google.com, pub-2086612186107816, DIRECT, f08c47fec0942fa0
```

### 2.4 Los cuatro casos de referencia

Son cálculos conocidos que deben dar siempre la misma cifra mientras no cambien las reglas fiscales
de 2026. Si alguno da otra cosa después de publicar, algo se ha roto (o has cambiado cifras fiscales
y tienes que verificar el resultado nuevo a mano). Los tests (`npm test`) ya cubren los cuatro, y
`npm run check:ref` los comprueba en la web real (sección 2.3). Abajo están los pasos por si
quieres repetirlos a mano.

**1. Portada: $2,095.21 (desde enero de 2027; con las cifras de 2026 eran $2,092.60).** La
estimación de la portada viene rellenada con un salario de $65,000, pago cada dos semanas
(*biweekly*), *Single* y sin estado. Debe mostrar **Take-home per paycheck $2,095.21**. Cuenta:
impuesto federal de 2027 sobre $65,000 − $16,600 = $48,400 → $1,280 + 12% × $35,600 = $5,552;
Social Security $4,030; Medicare $942.50; neto $54,475.50 ÷ 26. Como la cifra viene en el HTML, se
comprueba con un comando:

```sh
curl -s https://netwagetax.com/ | grep -o '\$2,095\.21' | head -1
# $2,095.21
```

**2. Propinas con Georgia: $960.** Abre
<https://netwagetax.com/tools/obbba-tax-calculator/?state=GA> (el estado ya viene seleccionado):

- *Modified adjusted gross income (MAGI)*: `52000`
- *Qualified tips (W-2 Box 12, code TP)*: `8000`
- Marca la casilla de la ocupación (*My occupation is on the Treasury Department’s list…*)
- Marca *I have a valid SSN*

Resultado: **Federal income tax saved $960**.

**3. Mayores de 65: $1,320.** Abre <https://netwagetax.com/tools/senior-deduction-calculator/>:

- *Filing status*: **Married filing jointly**
- *Were you born before January 2, 1962?*: **Yes** (viene marcado)
- *Was your spouse born before January 2, 1962?*: **Yes**
- *Modified adjusted gross income (MAGI)*: `200000`

Resultado: **Federal income tax saved $1,320**.

**4. Intereses del coche: $720.** Abre
<https://netwagetax.com/tools/car-loan-interest-deduction-calculator/>:

- *Filing status*: **Single** (viene marcado)
- *Car loan interest paid in 2026*: `8000`
- *Modified adjusted gross income (MAGI)*: `125000`

Resultado: **Federal income tax saved $720** (deducción de $3,000 tras la reducción por ingresos).

Comprueba también que se puede imprimir o descargar el resultado de al menos una calculadora y que la
consola del navegador (F12 → *Console*) no muestra errores en rojo.

---

## 3. Actualización anual

Cada año hay que poner al día las cifras. Hazlo todo en una rama (sección 2.1) y publica solo cuando
`npm test`, `npm run build` y `npx astro check` estén en verde.

> **Antes de empezar:** las cifras federales y de FICA se guardan **por año** y no se renombran:
> `TAX_BRACKETS_2026` y `TAX_BRACKETS_2027`, `STANDARD_DEDUCTION_2026` y `_2027`,
> `SOCIAL_SECURITY_WAGE_BASE_2026` y `_2027`, reunidas en `TAX_BRACKETS_BY_YEAR`,
> `STANDARD_DEDUCTION_BY_YEAR` y `SOCIAL_SECURITY_WAGE_BASE_BY_YEAR`. Para un año nuevo se **añade**
> la constante `_2028` y su entrada en la tabla `_BY_YEAR`; las de años anteriores se dejan.

### 3.0 Dos años a la vez: nómina y declaración

La web usa dos años, definidos en `src/lib/site.ts`:

| Constante | Qué usa ese año | Cuándo cambia |
| :-- | :-- | :-- |
| `PAYCHECK_TAX_YEAR` | Calculadora de nómina y estimación de la portada (tramos federales, deducción estándar y base de la Social Security) | **1 de enero**: las nóminas siguen el año en curso |
| `SITE_TAX_YEAR` | Calculadoras de la declaración (propinas y horas extra, mayores de 65, coche), páginas de estado y reglas estatales | **Al acabar la temporada de declaraciones (finales de abril)**: hasta entonces la gente presenta la declaración del año anterior |

Mientras `PAYCHECK_TAX_YEAR` va un año por delante:

- La franja de arriba dice "2027 paychecks · 2026 tax returns".
- Las tres calculadoras de la declaración muestran "For your 2026 tax return, filed in 2027." bajo el título (`RETURN_YEAR_LABEL`).
- La nómina calcula el impuesto estatal y los descuentos estatales con las reglas estatales de `SITE_TAX_YEAR`, y lo avisa junto a la fila (`STATE_RULES_NOTE`) y en una pregunta frecuente. Oregón resta el impuesto federal del mismo año que sus reglas (2026).

**En enero:** sube `PAYCHECK_TAX_YEAR`, comprueba que existen las cifras federales y de FICA de ese año (secciones 3.1 y 3.2) y actualiza el caso de referencia 1 (sección 2.4), `HOME_REFERENCE` en `scripts/check-production.sh` y el caso 1 de `scripts/check-reference-cases.mjs`.

**A finales de abril:** sube `SITE_TAX_YEAR`. Antes, las reglas estatales y los parámetros de Schedule 1-A de ese año tienen que estar puestos (secciones 3.3 y 3.4). Los avisos de arriba desaparecen solos cuando los dos años coinciden.

### 3.1 Cifras federales: tramos y deducción estándar

**Dónde encontrarlas.** Cada otoño, en octubre o noviembre (la de 2026 salió el 9 de octubre de
2025), el IRS publica los ajustes por inflación del año siguiente en una *Revenue Procedure* (las de 2026 están en la **Rev. Proc.
2025-32**). Búscala en irs.gov como "IRS releases tax inflation adjustments for tax year 2027". El
comunicado enlaza al PDF de la Rev. Proc.

**Archivo:** `src/lib/marginal-rate.ts`

| Constante | Qué contiene | Dónde está en la Rev. Proc. |
| :-- | :-- | :-- |
| `TAX_BRACKETS_2026` | Tramos por estado civil: `single`, `hoh` (head of household), `mfj` (married filing jointly), `mfs` (married filing separately) | Tablas de tipos (*Tax Rate Tables*), sección 3.01 en 2026 |
| `STANDARD_DEDUCTION_2026` | Deducción estándar por estado civil | *Standard Deduction*, sección 3.14 en 2026 |
| `ADDITIONAL_STANDARD_DEDUCTION_AGED_2026` | Deducción adicional por tener 65 años o más: `unmarried` y `married` | *Additional standard deduction for aged or blind*, sección 3.14(3) en 2026 |

Cómo leer los tramos: cada lista de `buildBrackets([...])` contiene los **límites superiores** de
los tramos del 10%, 12%, 22%, 24%, 32% y 35%, en ese orden. El 37% no tiene límite. En la tabla del
IRS son las cifras de la columna *"but not over"*. Ejemplo de 2026 para *single*:

```ts
single: buildBrackets([12_400, 50_400, 105_700, 201_775, 256_225, 640_600]),
```

Los tipos (10%, 12%... 37%) están en `rates`, en el mismo archivo. Solo cambian si cambia la ley.

Actualiza también el comentario de cabecera del archivo con el número de la Rev. Proc. nueva.

### 3.2 Base de la Social Security

**Dónde encontrarla.** La Social Security Administration (SSA) anuncia la base salarial máxima
(*contribution and benefit base*) del año siguiente en octubre, junto con el ajuste de las
pensiones (*COLA*). La página oficial es <https://www.ssa.gov/oact/cola/cbb.html>. Para 2026 es
$184,500; para 2027, $192,300 (anuncio del 14 de octubre de 2026).

**Archivo:** `src/lib/fica.ts` → constantes `SOCIAL_SECURITY_WAGE_BASE_2026`, `SOCIAL_SECURITY_WAGE_BASE_2027` y la tabla `SOCIAL_SECURITY_WAGE_BASE_BY_YEAR`.

**Cuando la SSA la anuncia (octubre):** añade la constante del año siguiente (por ejemplo
`SOCIAL_SECURITY_WAGE_BASE_2028`) con su comentario (fuente y fecha del anuncio) y su entrada en
`SOCIAL_SECURITY_WAGE_BASE_BY_YEAR`. No cambia nada en la web hasta que `PAYCHECK_TAX_YEAR` pase a
ese año en enero (sección 3.0).

Lo demás de ese archivo lo fija la ley y no cambia con la inflación: `SOCIAL_SECURITY_RATE` (6.2%),
`MEDICARE_RATE` (1.45%), `ADDITIONAL_MEDICARE_RATE` (0.9%) y `ADDITIONAL_MEDICARE_THRESHOLD`
($200,000 / $250,000 / $125,000).

### 3.3 Topes de la OBBBA (propinas, horas extra, mayores, coche)

**Archivo:** `src/lib/obbba-params.ts`. Todas las cifras son las de la ley (OBBBA, H.R. 1,
Pub. L. 119-21), **no se ajustan por inflación** y valen para 2025–2028. Solo hay que cambiarlas si
el Congreso modifica la ley o el IRS publica otra interpretación.

| Deducción | Constante | Valores actuales |
| :-- | :-- | :-- |
| Propinas | `OBBBA_2026_PARAMS.tips` | tope $25,000 (también en declaración conjunta); reducción a partir de $150,000 de MAGI ($300,000 conjunta) |
| Horas extra | `OBBBA_2026_PARAMS.overtime` | tope $12,500 ($25,000 conjunta); mismos umbrales |
| Reducción de propinas y horas extra | `PHASEOUT_STEP_SIZE_USD`, `PHASEOUT_REDUCTION_PER_STEP_USD` | $100 menos por cada $1,000 completos por encima del umbral |
| Mayores de 65 | `SENIOR_PARAMS` | $6,000 por persona; −6% del MAGI por encima de $75,000 ($150,000 conjunta) |
| Intereses del coche | `CAR_LOAN_PARAMS` | tope $10,000 por declaración; −$200 por cada $1,000 **o fracción** por encima de $100,000 ($200,000 conjunta) |

Cada parámetro tiene una tabla por año (`PARAMS_BY_YEAR`, `SENIOR_PARAMS_BY_YEAR`,
`CAR_LOAN_PARAMS_BY_YEAR`) con entradas de 2025 a 2028. Si un año cambia una cifra, crea un objeto
nuevo para ese año en lugar de modificar el que comparten todos.

Las deducciones terminan en 2028. Si el Congreso no las prorroga, a partir de 2029 habrá que retirar
o adaptar las calculadoras.

Pendiente: cuando el IRS publique el **Schedule 1-A definitivo de 2026** y sus instrucciones, revisa
las calculadoras de mayores y de coche y retira el aviso de borrador: la constante
`SCHEDULE_1A_DRAFT_NOTICE` de `src/lib/site.ts` y la palabra "draft" de las líneas `basis` de
`src/lib/schedule-1a-summary.ts` (detalles en `docs/PENDING-UPDATES.md`).

### 3.4 Datos de cada estado

**Archivo principal:** `src/lib/state-tax-data.ts`. Cada estado es **una línea** dentro de `ROWS`,
creada con una de estas tres funciones según su tipo de impuesto:

```ts
NO_TAX(código, nombre, nota)                                                   // sin impuesto sobre salarios
FLAT(código, nombre, tipo, exentoAprox, nota, notaLocal?)                      // tipo único
GRAD(código, nombre, tipoMedio, exentoAprox, [tipoMín, tipoMáx], nota, notaLocal?)  // tramos progresivos
```

Ejemplo real:

```ts
FLAT('GA', 'Georgia', 0.0499, 15_000, 'Flat 4.99% tax from January 1, 2026, under HB 463 (2026). ...'),
```

Qué significa cada campo (los tipos se escriben en tanto por uno: 4.99% = `0.0499`):

| Campo | Significado |
| :-- | :-- |
| `estimateRate` | Tipo que aplica la estimación. En `FLAT` es el tipo legal. En `GRAD` es un **tipo medio** calibrado para un contribuyente *single* con $65,000 de salario (`GRADUATED_REFERENCE_WAGE`) |
| `exemptAmount` | Parte del sueldo que no tributa: deducción estándar + exención personal (+ tramo al 0%) de un *single* |
| `bracketRange` | Solo `GRAD`: tipo más bajo y más alto, por ejemplo `[0.01, 0.133]` |
| `note` | Explicación que aparece en la página del estado |
| `localTaxNote` | Impuestos locales (ciudades, condados), si los hay |

Hay dos formas de calcular el impuesto de un estado:

- **Motor de tramos** (`src/lib/state-bracket-engine.ts`): resta la deducción del estado, aplica todos
  los tramos de `BRACKETS` y suma los recargos. Lo usan los estados cuya entrada de `BRACKETS` tiene
  `engine` (ahora Arizona, California, Georgia, Maryland, New York, North Carolina, Oregon, South
  Carolina y West Virginia, todos con *single*, *married filing jointly* y *head of household*). En ellos, `estimateRate` y
  `exemptAmount` ya no se usan: se quedan en `ROWS` solo por si hubiera que volver a la estimación.
- **Estimación simplificada**, en todos los demás: `(salario − exemptAmount) × estimateRate`, más el
  recargo de la tabla `SURTAXES` si el estado tiene uno (hoy solo Massachusetts).

**Estados civiles.** Los cuatro estados del motor (CA, NY, SC y WV) tienen reglas propias para
*single*, *married filing jointly* y *head of household*. *Married filing separately* y los otros 47
estados se calculan con las cifras de *single*. En esos casos, si el estado civil no es *Single*, las
calculadoras de nómina (también la de la portada) y de propinas, y sus exportaciones (impresión, Word y
Excel), muestran junto al impuesto estatal el aviso `SINGLE_RATES_WARNING` ("State tax uses
single-filer rates for now, so it may be too high for married couples."). Lo decide
`singleRatesWarning()` en `state-tax-data.ts`: el aviso desaparece en cuanto un estado del motor tiene
tramos para ese estado civil en `bracketsByStatus`. El texto que describe el método ("brackets for your
filing status", "single-filer brackets" o "simplified single-filer estimate") sale de
`stateTaxMethod()`.

En la estimación simplificada, en los estados `GRAD`, cuando
cambian los tramos hay que **recalcular** `estimateRate`: aplica los tramos nuevos a
$65,000 − `exemptAmount`, divide el impuesto resultante entre esa misma base y redondea a cuatro
decimales.

En el mismo archivo hay otras tablas por estado:

| Tabla | Para qué sirve |
| :-- | :-- |
| `SOURCE_URLS` | Web oficial del departamento de hacienda de cada estado |
| `LOCAL_TAX_LABELS` | Texto corto para "Local income taxes" cuando hay impuestos locales |
| `RATE_SOURCES` | Documento oficial del tipo actual (ley o publicación del estado) |
| `SURTAXES` | Recargos que se suman a la estimación simplificada (el 4% de Massachusetts por encima de `MA_SURTAX_THRESHOLD`) |
| `BRACKETS` | Tabla completa de tramos para *single*, cuando está verificada |
| `NEIGHBORS` | Estados vecinos (no cambia) |

**Añadir o actualizar los tramos de un estado.** Añade (o modifica) su entrada en `BRACKETS`:

```ts
CA: {
  year: 2026,                                   // año fiscal de la tabla
  source: 'https://www.ftb.ca.gov/forms/...pdf', // documento oficial de donde salen los tramos
  brackets: [
    { over: 0, rate: 0.01 },                     // "rate" se aplica a la renta por encima de "over"
    { over: 11_079, rate: 0.02 },
    // ...
  ],
  note: 'Texto opcional bajo la tabla (recargos, recapture...).',
},
```

La página del estado muestra la tabla sola en cuanto la añades. Si `year` es anterior al año de la
web, aparece automáticamente una nota que explica que las cifras del año nuevo todavía no están
publicadas. Mientras la entrada no tenga `engine`, la tabla solo se muestra: la estimación sigue
usando `estimateRate`.

**Pasar un estado al motor de tramos.** Cuando la tabla de `BRACKETS` de un estado esté comprobada
con la fuente oficial, puedes hacer que el cálculo la use:

1. **Comprueba la deducción** del estado para un *single* en la fuente oficial: deducción estándar,
   exención personal o, si depende de la renta, la cifra máxima y entre qué ingresos se reduce.
2. **Añade `engine`** a su entrada de `BRACKETS`. Hay dos tipos de deducción:

   ```ts
   WV: {
     engine: { deduction: { kind: 'fixed', amount: 2_000, label: 'Personal exemption' } },
     year: 2026,
     // ...source, brackets y note, como antes
   },
   SC: {
     engine: {
       deduction: {
         kind: 'phaseout',      // se reduce con la renta
         max: 15_000,           // deducción completa
         phaseoutStart: 40_000, // desde aquí empieza a reducirse
         phaseoutEnd: 95_000,   // aquí ya es 0
         roundDownTo: 10,       // la reducción se redondea hacia abajo a múltiplos de $10 (0 = sin redondeo)
         label: 'South Carolina income adjusted deduction (SCIAD)',
       },
     },
     // ...
   },
   ```

   `label` es el texto de la fila de la deducción en el ejemplo de la página del estado. Si el estado
   tiene un recargo, añade `surcharges` (ejemplo real en `BRACKETS.CA`:
   `[{ over: 1_000_000, rate: 0.01, label: 'Behavioral Health Services Tax' }]`). Si tiene un crédito
   personal, añade `personalCredits` (ejemplo real en `BRACKETS.CA`:
   `{ amount: 153, label: 'Personal exemption credit', phaseout: { start: 252_203, stepSize: 2_500, reductionPerStep: 6 } }`,
   es decir, $153 que bajan $6 por cada $2,500, o fracción, de renta por encima de $252,203; sin
   `phaseout`, el crédito es fijo). `label` es el texto de su fila en el ejemplo. Si el crédito
   desaparece de golpe por encima de una renta, usa `incomeLimit` (Oregon: $100,000). Si la exención
   depende de tramos de AGI, usa la deducción `kind: 'tiers'` (Maryland). `federalTaxSubtraction` resta
   el impuesto federal (Oregon), con un tope fijo (`cap`) o por tramos de AGI (`capByAgi`); el impuesto
   federal lo calcula `federalTaxOnWages()` con el modelo federal de la web, salvo en la calculadora de
   propinas, que pasa el impuesto ya reducido por la deducción de Schedule 1-A. Las reducciones por renta
   usan siempre el AGI federal, no la renta estatal después de restar propinas y horas extra.
3. **Calcula a mano** el impuesto a $30,000, $65,000 y $150,000 de salario y añade los tres casos a
   la lista de `src/lib/state-tax-data.test.ts` (busca `Reference values worked out by hand`), con la
   cuenta en un comentario. Añade también el código del estado al test de `BRACKET_ENGINE_STATES`.
4. **Ejecuta las tres comprobaciones** (sección 1.3) y abre la página del estado: el ejemplo de
   $65,000 debe tener una fila por tramo, sin el aviso amarillo de *Simplified estimate*.

Nada más: `/methodology/`, la página del mapa y las calculadoras leen la lista de estados del motor
(`BRACKET_ENGINE_STATES`) y se actualizan solas.

**Otros estados civiles.** Dentro de `engine`, un estado civil tiene reglas propias cuando aparece en
`bracketsByStatus` (`mfj`, `hoh` o `mfs`). Para ese estado civil, el motor usa esos tramos, la
deducción de `deductionByStatus` y el crédito de `personalCreditsByStatus`; si falta alguno de los
dos, usa el de *single*. Los recargos (`surcharges`) son los mismos para todos. Un estado civil que no
está en `bracketsByStatus` usa todas las reglas de *single* y muestra el aviso. Ejemplo real
(`BRACKETS.SC`, mismos tramos para todos y deducción distinta):

```ts
engine: {
  deduction: SCIAD(15_000, 40_000, 95_000),
  bracketsByStatus: { mfj: SC_BRACKETS, hoh: SC_BRACKETS },
  deductionByStatus: { mfj: SCIAD(30_000, 80_000, 190_000), hoh: SCIAD(22_500, 60_000, 142_500) },
},
```

Si los tramos de un estado civil son distintos de los de *single* (California y New York), la página
del estado añade su tabla debajo de la de *single*. Calcula a mano MFJ y HoH a $65,000, $120,000 y
$250,000 y añádelos a `src/lib/state-brackets-by-status.test.ts`.

Al actualizar cada año: California publica sus tablas Y (MFJ) y Z (HoH) en el mismo PDF que la X, y la
deducción y los umbrales de reducción del crédito en las instrucciones del Form 540 (`BRACKETS.CA`,
comentario). New York: Tax Law § 601(a) y (b) y la tabla de deducciones estándar de las instrucciones
del IT-201. South Carolina: la SCIAD de cada estado civil en el § 12-6-1140(15). West Virginia: la
tabla de § 11-21-4j(a) y la exención de § 11-21-16 ($2,000 por persona).

Dos simplificaciones: no se cuentan dependientes (créditos o exenciones por dependiente en California,
New York y West Virginia); por eso, con un estado civil que no sea *Single*, las calculadoras y sus
exportaciones añaden junto al impuesto estatal `DEPENDENTS_NOTE` ("Doesn’t include dependent credits
or exemptions."), y en PENDING-UPDATES hay anotado un futuro campo de número de dependientes. Además, y en New York la ley redondea al dólar las cantidades base de cada tramo
("$1,174 plus 5.40%..."), mientras que el motor suma los tramos sin redondear: la diferencia es de
menos de $1.

**Añadir la fuente del tipo.** Añade una entrada en `RATE_SOURCES`:

```ts
GA: { url: 'https://...', label: 'HB 463 (2026), as passed (PDF)' },
```

**Tratamiento estatal de propinas y horas extra.** Está en `src/lib/state-tips-overtime.ts`, en
`TIPS_OVERTIME_RULES`. Cada estado tiene:

- `treatment`: una de `'no-wage-tax'`, `'follows'`, `'tips-only'`, `'own'`, `'does-not-follow'` o
  `'unconfirmed'`.
- `detail`: una o dos frases que explican lo que hace el estado.
- `sources`: los documentos oficiales (`label`, `url` y `date` opcional). Son obligatorios salvo en
  `'unconfirmed'`.
- `checked`: la fecha en que lo comprobaste, en formato `'2027-01-15'`.
- `inferred`, `own` y `calculatorNote`: solo en los casos que ya los usan.

Esos datos aparecen en la guía `/guides/which-states-tax-tips-and-overtime/`, en las páginas de los
estados y en la calculadora de propinas. Después de cambiarlos, repite el caso de referencia 2
(Georgia) de la sección 2.4.

### 3.4.1 Estados con cálculo especial

> **Atención:** para estos estados, el método general de la sección 3.4 (aplicar los tramos a
> $65,000 − `exemptAmount` y dividir) **no sirve tal cual**. Cada uno tiene una regla que el modelo
> sencillo `(salario − exemptAmount) × estimateRate` no puede representar directamente. Por eso
> `exemptAmount` o `estimateRate` se calcularon a mano para un *single* con $65,000, y la cuenta está
> en el comentario que hay justo encima de la línea del estado en `state-tax-data.ts`. Lee ese
> comentario antes de cambiar nada, rehaz la cuenta con las cifras nuevas y actualiza también el
> comentario.

| Estado | Qué tiene de especial | Qué hacer al actualizarlo |
| :-- | :-- | :-- |
| **Oregon** (`OR`) | Motor de tramos. Resta el impuesto **federal** pagado hasta $8,750 (2026), tope que baja $1,750 por cada $5,000 de AGI desde $125,000 ($10,000 desde $250,000 para MFJ y HoH) y llega a 0 en $145,000 ($290,000). Crédito por exención de $263 por persona, que no se da por encima de $100,000 de AGI ($200,000 para MFJ y HoH). HoH usa los tramos de casados (Chart J) y su deducción estándar ($4,560) es todavía la de 2025 | **Depende de las cifras federales:** el impuesto federal sale del modelo federal de la web, así que al cambiar los tramos federales (sección 3.1) cambia Oregon. Cada enero, toma de las *Withholding Tax Formulas* del DOR los tramos, las deducciones, el tope de la resta, su escala y el crédito (`BRACKETS.OR`, función `OR_SUBTRACTION_CAPS`), y de las instrucciones del OR-40 la deducción de HoH y los límites del crédito. Actualiza los valores de OR en `src/lib/state-bracket-engine-phase2.test.ts` |
| **Maryland** (`MD`) | Motor de tramos, solo impuesto estatal: el de condado sigue fuera (nota de impuestos locales). Tramos de la ley de presupuesto de 2025 (hasta 6.5%). Deducción estándar fija ($3,350 / $6,700) más una exención de $3,200 por persona que baja por tramos de AGI (deducción `kind: 'tiers'`) | Cada enero, toma de la *Payment Voucher Worksheet* del Comptroller los tramos (Schedules I y II), la deducción y la tabla de la exención. **(solo 2026)** Confirma la deducción con las instrucciones del Form 502 de 2026: el MW507 dice $3,400 |
| **Arizona** (`AZ`), **North Carolina** (`NC`) | Motor de tramos con un solo tipo (2.5% y 3.99%) y la deducción estándar de cada estado civil | Arizona: la deducción se indexa como la federal (A.R.S. 43-1041 H); confírmala con los formularios de ADOR. North Carolina: tipo y deducciones en la web del NCDOR; el tipo baja en 2027 (S.L. 2026-41) |
| **South Carolina** (`SC`) | Su deducción propia (SCIAD) es de $15,000 y se reduce en proporción a la parte del AGI federal entre $40,000 y $95,000. Se calcula con el motor de tramos: la SCIAD está en `BRACKETS.SC.engine` y se aplica a cada salario | Actualiza en `BRACKETS.SC.engine` la cifra máxima, el inicio y el final de la reducción y el redondeo (hoy, hacia abajo a múltiplos de $10). A partir de 2027 el umbral del tramo ($30,000) se ajusta por inflación: actualiza `BRACKETS.SC` y los valores de referencia de SC en los tests |
| **Wisconsin** (`WI`) | La deducción estándar decrece con los ingresos: $13,960 menos el 12% de lo que pase de $20,120 ($8,574 a $65,000), más $700 de exención = `exemptAmount` $9,274 | Toma del Form 1-ES (o de las instrucciones del Form 1) la deducción máxima, el porcentaje y el umbral nuevos, recalcula la deducción a $65,000 y suma la exención |
| **Ohio** (`OH`) | Es `FLAT`, pero tiene un tramo al 0% ($26,050) y una exención personal que depende del MAGI: $2,400 hasta $40,000, $2,150 de $40,000 a $80,000 y $1,900 de $80,000 a $500,000. `exemptAmount` = $26,050 + $2,150 = $28,200, la exención que corresponde a $65,000, que la estimación aplica a todos los salarios (la `note` lo dice) | Actualiza el tramo al 0%, los tres niveles de exención y el tipo, y vuelve a sumar el tramo al 0% más la exención del nivel de $40,000–$80,000. Si cambian las cifras, cambia también la `note` |
| **Utah** (`UT`) | Tipo único del 4.45% con `exemptAmount` = 0: el crédito del contribuyente (6% de la deducción estándar federal, que se reduce con los ingresos) **no se aplica**, y la `note` lo avisa | Actualiza el tipo y `RATE_SOURCES.UT`. Mantén la `note` del crédito mientras la estimación no lo calcule (está previsto en el *Bracket engine* de `docs/PENDING-UPDATES.md`) |
| **Vermont** (`VT`) | Con un AGI superior a $150,000, el impuesto es el mayor entre el 3% del AGI y el de la tabla de tramos. La regla aparece en la `note` de `BRACKETS.VT`, pero la estimación no la aplica (a $65,000 no influye). `exemptAmount` mezcla la deducción estándar de 2025 ($7,650) y la exención de 2026 ($5,400) | Cuando salgan las tablas de tramos oficiales del año, sustituye `BRACKETS.VT` y cambia `year`. Actualiza la deducción estándar y la exención y recalcula `estimateRate`. Comprueba que la regla del 3% y el umbral de $150,000 no han cambiado. No uses las "VT Rate Schedules" de retención: no son los tramos del impuesto |
| **Arkansas** (`AR`) | Dos tablas de tramos: con ingresos netos de hasta $94,700 se usa una que empieza en el 0%. El crédito personal de $29 no se aplica | Recalcula con la tabla de ingresos bajos (es la que corresponde a $65,000) y comprueba el límite de $94,700 |
| **Maine** (`ME`) | La deducción estándar ($15,700) y la exención ($5,300) se reducen por encima de $102,250 de ingresos; `exemptAmount` = $21,000 solo vale por debajo de ese umbral | Toma las cifras nuevas de las tablas de retención de Maine (MRS) y comprueba que $65,000 sigue por debajo del umbral |
| **Nebraska** (`NE`) | El crédito por exención personal ($176) no se aplica. La cuenta de `estimateRate` está en el comentario | Aplica los tramos nuevos a $65,000 − `exemptAmount`, sin el crédito |
| **Alabama** (`AL`) y **Missouri** (`MO`) | Permiten restar el impuesto federal, como Oregon, pero todavía no están en el motor, así que el modelo no lo calcula aparte. Alabama, además, tiene su propia exención de horas extra: $1,000 por contribuyente (`TIPS_OVERTIME_RULES.AL`) | Si cambias sus cifras, ten en cuenta la resta del impuesto federal al calibrar `estimateRate` |
| **Georgia** (`GA`) | Motor de tramos con un solo tipo (4.99%). Exención propia de propinas y horas extra ($1,750 cada una, `TIPS_OVERTIME_RULES.GA.own`): las horas extra son por empleado (hasta $3,500 en conjunta si ambos cónyuges las tienen) y las propinas, un solo límite por declaración; el DOR no lo ha aclarado. La deducción estándar es de $15,000 desde 2026 para *single* y HoH y $30,000 para MFJ (HoH va con *single* en la HB 463, secciones 2-3 y 5-1) y sube $375 al año desde 2027 hasta $18,000; esas subidas y la bajada del tipo (0.125 puntos al año) dependen de la recaudación | Cada enero, confirma el tipo y la deducción (`exemptAmount`). Después, repite el caso de referencia 2 de la sección 2.4: si cambias el tipo, el texto de la línea estatal cambia, pero el ahorro federal ($960) no |
| **California** (`CA`) | Recargo del 1% (Behavioral Health Services Tax) por encima de $1 millón de base imponible; el tipo máximo de `bracketRange` (13.3%) lo incluye. Se calcula con el motor de tramos, con el recargo en `BRACKETS.CA.engine.surcharges`. `BRACKETS.CA` es todavía la tabla de 2025, igual que la deducción estándar ($5,706) y el crédito por exención personal ($153, que se reduce por encima de $252,203 de AGI federal), que están en `engine` | Actualiza `BRACKETS.CA`, la deducción, el crédito y su reducción cuando la FTB publique las cifras de 2026 (instrucciones del Form 540 y tablas del 540 2EZ; los enlaces están en el comentario de `BRACKETS.CA`), y luego los valores de referencia de CA en los tests. El 12.3% y el "$1 million" también están escritos en la FAQ del directorio (`src/lib/state-directory-content.ts`) |
| **Massachusetts** (`MA`) | Recargo del 4% sobre la base imponible por encima de $1,107,750 en 2026 ($1,083,150 en 2025). La estimación lo aplica (tabla `SURTAXES`) | El umbral se ajusta por inflación cada año (fuente: <https://www.mass.gov/info-details/massachusetts-tax-rates>): cambia `MA_SURTAX_THRESHOLD` (la FAQ del directorio lo toma de ahí), la cifra escrita en la `note` de MA y los valores de MA en `src/lib/external-review-fixes.test.ts` |
| **New York** (`NY`) y **Connecticut** (`CT`) | Tienen *recapture* (los contribuyentes con ingresos altos pierden la ventaja de los tramos bajos), que no se calcula: solo se menciona en la nota. New York se calcula con el motor de tramos (sin el *recapture*) | `BRACKETS.NY` sale ahora de las tablas de retención: cámbialo a las instrucciones del IT-201 cuando se publiquen (`docs/PENDING-UPDATES.md`) |
| **Oregon**, deducción del coche | Oregon no permite la deducción de intereses del coche en su impuesto (SB 1507), y se dice en `CAR_LOAN_STATE_NOTE` (`src/lib/state-page-content.ts`) y en la FAQ de la calculadora del coche | Después del referéndum sobre SB 1507, actualiza las dos cosas si el resultado cambia la regla |

### 3.4.2 Descuentos estatales de nómina (SDI, baja pagada, desempleo)

Están en `src/lib/state-payroll-deductions.ts` (`STATE_PAYROLL_RULES`): un programa por línea, con su
tipo del trabajador (`rate`), su tope salarial anual (`wageCap`) o su máximo semanal o anual
(`weeklyMax`, `annualMax`), las fuentes y la fecha de consulta (`checked`). Se aplica siempre la parte
**máxima** que la empresa puede descontar al trabajador, y los descuentos se restan del neto sin
cambiar la base de ningún impuesto (son post-tax). Los impuestos locales siguen fuera.

**Casi todos cambian cada enero.** Comprueba en la agencia de cada estado (los enlaces están en
`sources`) y actualiza `rate`, `wageCap`, `weeklyMax`, `annualMax` y `checked`:

| Estado | Qué cambia | Dónde mirarlo |
| :-- | :-- | :-- |
| California SDI | Tipo (1.3% en 2026; la EDD prevé 1.4% en 2027). Sin tope | EDD, DE 202 |
| New York SDI y PFL | SDI: 0.5% con máximo de $0.60 por semana (ley, no cambia). PFL: tipo y máximo anual ($411.91 en 2026; para 2027 ya publicado 0.452% y $451.81) | paidfamilyleave.ny.gov |
| New Jersey TDI, FLI, UI y WF/SWF | Tipos del trabajador y las dos bases ($171,100 TDI/FLI, $44,800 UI/WF en 2026) | NJDOL, rate information |
| Washington PFML y WA Cares | PFML: tipo total y la parte del trabajador (1.13% × 71.43% en 2026; 1.2% × 70.7% en 2027) y el tope (base de la Social Security). WA Cares: 0.58%, sin tope | paidleave.wa.gov, wacaresfund.wa.gov |
| Massachusetts PFML | Tipo total y reparto: en 2026, 0.28% de *medical leave* (40% del 0.70%) + 0.18% de *family leave* (100%) = 0.46%. En 2027 cambia el reparto (Chapter 101 of the Acts of 2026) | mass.gov (bloquea las descargas: ábrelo en el navegador) |
| Oregon Paid Leave y Statewide Transit Tax | Tipo (60% del 1%) y tope; el *transit tax* (0.1% en 2026, se llegó a anunciar 0.2%) | Paid Leave Oregon, Oregon DOR |
| Rhode Island TDI | Tipo (1.1%) y base ($100,000) | DLT (bloquea las descargas) |
| Hawaii TDI | Máximo semanal ($7.50 en 2026, el 0.5% de la base semanal de $1,500.21) | DLIR/DCD, aviso de diciembre |
| Colorado FAMLI, Connecticut, Minnesota, Delaware, Maine | Tipo y tope. Colorado baja a 0.86% total en 2027; Delaware y Maine fijan su tipo por ley hasta 2026 y 2027; Minnesota usa la base de la Social Security redondeada al millar ($185,000) | Agencia de cada estado |
| Alaska UI, Pennsylvania UC | Tipo del trabajador y, en Alaska, la base ($54,200 en 2026) | AK DOLWD, PA DLI |
| Maryland, Vermont | Solo una nota: Maryland empieza a cotizar el 1 de enero de 2027 (entonces hay que añadir sus programas); en Vermont la empresa decide si descuenta hasta el 0.11% | — |

Después, actualiza los valores a mano de `src/lib/state-payroll-deductions.test.ts` (a $65,000 y por
encima de los topes).

Los tests de `src/lib/state-tax-data.test.ts` fijan algunos de estos valores (por ejemplo, el tipo y
la deducción de Georgia). Si un test falla después de un cambio que has comprobado con la fuente
oficial, actualiza el número del test.

### 3.4.3 Bloque de sueldo neto en las páginas de estado

Cada página de estado muestra el sueldo neto a $40,000, $65,000 y $100,000 (`takeHomeRows` en
`src/lib/state-page-content.ts`), calculado con la calculadora de nómina (`PAYCHECK_TAX_YEAR`). La columna de
casados solo sale en los estados sin impuesto y en los del motor de tramos (`showsJointTakeHome`). Los
descuentos de nómina y la comparación con los vecinos salen de los mismos datos. No hay cifras escritas a mano:
si cambias un tipo o un tramo, las tablas cambian solas.

Cuando un estado publique sus descuentos de nómina del año nuevo, añádelos en
`STATE_PAYROLL_RULES_BY_YEAR` (en `state-payroll-deductions.ts`) con `year` y fuente; Maryland FAMLI 2027 es el
ejemplo.

### 3.5 Fechas de revisión

Después de cada revisión, actualiza las fechas. La web las muestra a los usuarios.

| Constante | Archivo | Qué es |
| :-- | :-- | :-- |
| `FEDERAL_INCOME_TAX_CHECKED` | `src/lib/review-dates.ts` | Fecha en que comprobaste a mano las cifras federales que usan las calculadoras (tramos, deducción estándar, adicional por edad) con la Rev. Proc. del año, en formato `'2027-01-15'`. Sale en la franja superior de todas las páginas y en `/methodology/` |
| `FICA_FIGURES_CHECKED` | `src/lib/review-dates.ts` | Fecha en que comprobaste la base de la Seguridad Social y los tipos de Medicare con la SSA. Si es la misma que `FEDERAL_INCOME_TAX_CHECKED`, la franja dice "Federal and FICA figures"; si no, solo "Federal figures" |
| `STATE_REVIEWS` | `src/lib/state-tax-data.ts` | Fecha de la última revisión a mano de cada estado, agrupada por día. Cada página de estado la muestra como "Last reviewed". Cuando revises un estado, pásalo al grupo de ese día (o crea el grupo). Los que no están en ningún grupo usan `STATE_DATA_INITIAL_REVIEW` (los datos iniciales, 27 de septiembre de 2026) |
| `STATE_TAX_DATA_AS_OF` | `src/lib/state-tax-data.ts` | Texto con el año de los datos, por ejemplo `'2027 tax year (laws enacted through January 2027)'` |
| `checked` de cada estado | `src/lib/state-tips-overtime.ts` | Fecha de comprobación de propinas y horas extra. Las fechas que comparten varios estados están en constantes al principio del archivo (`C1004`, `C1008`). Crea una nueva, por ejemplo `const C0115 = '2027-01-15';`, y úsala en las filas que revises |
| `SITE_TAX_YEAR` | `src/lib/site.ts` | Año fiscal que muestra la web (2026). Cámbialo solo cuando hayas actualizado todas las cifras del año nuevo |
| `LEGAL_EFFECTIVE_DATE` | `src/lib/site.ts` | Fecha de entrada en vigor de la privacidad, los términos y el aviso legal. Cámbiala solo si modificas esos textos |

**Cambiar de año (2026 → 2027).** Además de `SITE_TAX_YEAR`, el año aparece escrito en muchos textos
(títulos, descripciones, preguntas frecuentes). Para encontrarlos todos:

```sh
grep -rn "2026" src --include=*.ts --include=*.tsx --include=*.astro | grep -v "test.ts"
```

Salen unos 270 resultados (en octubre de 2026), así que hazlo con calma, archivo por archivo. Revisa
cada resultado: algunos deben pasar a 2027 (títulos de las páginas, `TAX_YEAR` en
`src/components/CarLoanInterestApp.tsx`...) y otros deben quedarse como están (fechas de leyes,
"HB 463 (2026)", fuentes). Después, revisa a mano la portada, las cuatro calculadoras, `/methodology/`
y algunas páginas de estados.

---

## 4. Calendario anual

Resumen de `docs/PENDING-UPDATES.md`. Las tareas marcadas **(solo 2026–2027)** son puntuales; las
demás se repiten cada año. Marca cada tarea en `docs/PENDING-UPDATES.md` cuando la termines.

| Mes | Qué revisar |
| :-- | :-- |
| **Todos los meses** | Search Console (errores de indexación y páginas que pierden posiciones). Comprobaciones de producción de la sección 2.3. AdSense: que no haya avisos de política ni de `ads.txt` |
| **Enero** | **Descuentos estatales de nómina** (sección 3.4.2): tipos, topes y máximos de SDI, PFML, TDI, WA Cares y desempleo del trabajador de los 15 estados, y Maryland a partir de 2027. **Revisión completa de los estados** (hacia el 15): tipos, `exemptAmount`, `estimateRate`, `bracketRange`, notas, impuestos locales, tablas de tramos y `sourceUrl` de los 50 estados + DC. **Guía de propinas y horas extra:** revisa la categoría, el detalle, la fuente y la fecha de cada estado, sobre todo los marcados como *inferred* (AR, CT, IL, KS, LA, OH, OK, UT, WI, WV). Actualiza `STATE_TAX_DATA_AS_OF`, mueve cada estado revisado al grupo de su fecha en `STATE_REVIEWS`, cambia `NEXT_FULL_STATE_REVIEW` (`review-dates.ts`) a la siguiente revisión completa y actualiza las fechas `checked`. El día 1, sube `PAYCHECK_TAX_YEAR` al año nuevo (sección 3.0); `SITE_TAX_YEAR` se queda hasta finales de abril. **(solo 2026–2027)** Vermont: tramos y deducción estándar de 2026 (`BRACKETS.VT`). Carolina del Sur: tramo de 2027 indexado (`BRACKETS.SC`). Georgia: confirma el tipo de 2027 (4.865% o 4.99%) y si la deducción estándar sube a $15,375 |
| **Febrero** | Formularios estatales definitivos del año anterior: confirma las cifras que se basaban en borradores. **(solo 2026–2027)** Schedule 1-A definitivo de 2026 y sus instrucciones: revisa las calculadoras de mayores y de coche y retira `SCHEDULE_1A_DRAFT_NOTICE` |
| **Marzo–abril** | Temporada de declaraciones: es cuando más visitas hay; vigila que todo funcione. **A finales de abril**, sube `SITE_TAX_YEAR` (sección 3.0), con las reglas estatales y de Schedule 1-A del año nuevo ya puestas. Algunos estados publican sus tipos del año (Michigan publicó el de 2026 el 15 de abril) |
| **Mayo–junio** | Terminan las sesiones legislativas de muchos estados: busca leyes nuevas que cambien tipos o la deducción de propinas y horas extra (en 2026, Arizona firmó HB 4168 el 13 de junio) |
| **Julio** | Leyes que entran en vigor a mitad de año. Actualiza el texto de `STATE_TAX_DATA_AS_OF` ("laws enacted through mid-…") |
| **Agosto** | Algunos estados revisan sus tablas de retención (Maine publicó las suyas en agosto de 2026): comprueba las deducciones que salían de ellas |
| **Septiembre** | Repaso tranquilo de `docs/PENDING-UPDATES.md`: cierra lo pendiente antes de la temporada de otoño |
| **Octubre** | **IRS:** atento a la Rev. Proc. con los tramos y la deducción estándar del año siguiente (sección 3.1). Sale en octubre o noviembre: la de 2026 salió el 9 de octubre de 2025. **SSA:** base de la Social Security del año siguiente (sección 3.2). Revisión de los estados progresivos (`GRAD`) contra fuentes oficiales, añadiendo un `rateSource` a cada uno |
| **Noviembre** | **IRS:** si la Rev. Proc. no salió en octubre, sale ahora (sección 3.1). Cuando la tengas, actualiza también Oregon, que depende del impuesto federal (sección 3.4.1). Añade las cifras del año siguiente, pero no cambies `PAYCHECK_TAX_YEAR` hasta el 1 de enero. **(solo 2026)** Oregón: resultado del referéndum sobre SB 1507 (deducción del coche en el impuesto estatal) |
| **Diciembre** | Instrucciones de los formularios estatales del año nuevo. **(solo 2026–2027)** Nueva York: cambia `bracketsSource` a las instrucciones del IT-201. DC: instrucciones del D-40 de 2026, para saber si sigue la deducción de propinas y horas extra (`TIPS_OVERTIME_RULES.DC`). California: umbrales de 2026 de la reducción del crédito personal cuando la FTB publique las cifras completas (los tramos, la deducción y el crédito ya están desde el 29-12-2026). Alabama: aclarar si el tope de $1,000 de horas extra es por persona en declaración conjunta |

---

## 5. Revertir un despliegue que ha salido mal

Si después de publicar algo no funciona (una calculadora da un resultado raro, una página falla...),
primero **devuelve la web a la versión anterior** y luego arregla el problema con calma.

### 5.1 Vuelta atrás inmediata en Vercel (unos segundos)

1. Entra en vercel.com → el proyecto → pestaña **Deployments**.
2. Busca el despliegue de *Production* anterior al que falla (en estado *Ready*).
3. Abre su menú **⋯** y elige **Instant Rollback** (en algunas versiones del panel, **Promote to
   Production**). Confirma.
4. Comprueba la web con las secciones 2.3 y 2.4.

Dos cosas importantes:

- Después de un *rollback*, Vercel **deja de publicar automáticamente** los siguientes `push` a
  `main`, para que la versión mala no vuelva sola. Cuando tengas el arreglo publicado en `main`,
  vuelve a **Deployments** y promociónalo a producción (**Promote**), o pulsa **Undo Rollback** si el
  panel lo ofrece. Si no, la web se queda en la versión antigua aunque hagas `push`.
- En el plan gratuito (*Hobby*), es posible que solo puedas volver al despliegue inmediatamente
  anterior.

Esto solo cambia lo que se sirve en netwagetax.com; el código de `main` sigue teniendo el error.

### 5.2 Deshacer el cambio en el código (la solución definitiva)

Busca el commit de *merge* que introdujo el problema:

```sh
git checkout main
git pull
git log --oneline -10
```

Deshazlo con un commit nuevo que invierte sus cambios (`-m 1` indica que se conserva el lado de
`main`):

```sh
git revert -m 1 <hash-del-merge>
npm test
npm run build
npx astro check
git push origin main
```

`git revert` no borra la historia: añade un commit que deshace el cambio, y es la forma segura de
hacerlo. **Nunca uses `git push --force` en `main`.**

Si en el paso 5.1 hiciste un *rollback*, recuerda promocionar después este despliegue nuevo.

---

## 6. Lo que no hay que tocar nunca

Estos elementos sostienen los ingresos (AdSense) y el posicionamiento (SEO). Un cambio pequeño puede
hacer que dejen de mostrarse anuncios o que Google deje de indexar páginas, y a veces tarda semanas
en recuperarse.

| Qué | Dónde | Por qué |
| :-- | :-- | :-- |
| **`ads.txt`** | `public/ads.txt` | Autoriza a Google a vender los anuncios de la web. Debe contener exactamente `google.com, pub-2086612186107816, DIRECT, f08c47fec0942fa0`. Si cambia o desaparece, AdSense deja de pagar |
| **Script y cuenta de AdSense** | `src/layouts/BaseLayout.astro` (el `<script>` de `adsbygoogle.js` y la etiqueta `google-adsense-account` en el `<head>`), con el ID en `ADSENSE_CLIENT` de `src/lib/site.ts` | Cargan los anuncios y vinculan la web con la cuenta. Tampoco toques `src/components/AdSlot.tsx`, salvo para añadir un `slotId` que te dé el panel de AdSense |
| **Verificación de Search Console** | `GOOGLE_SITE_VERIFICATION` en `src/lib/site.ts` | Si cambia, pierdes el acceso a Search Console |
| **Redirecciones** | `vercel.json` (`/states` → `/state-taxes/`, `"trailingSlash": true`), `redirects` en `astro.config.mjs` y el script del principio de `src/pages/state-taxes/index.astro` (envía `?state=texas` a `/state-taxes/texas/`) | Mantienen funcionando los enlaces antiguos y los que ya tiene Google |
| **Canonical y barra final** | `site` y `trailingSlash: 'always'` en `astro.config.mjs`, y la etiqueta `<link rel="canonical">` de `src/layouts/BaseLayout.astro` | Le dicen a Google cuál es la URL oficial de cada página. Si cambian, Google puede ver páginas duplicadas y bajarlas de posición |
| **Las URL** | Nombres de archivo en `src/pages/` y los *slugs* de los estados (salen del nombre en `state-tax-data.ts`) | Cambiar una URL hace perder la posición que tenía en Google. Si alguna vez es imprescindible, añade una redirección permanente en `vercel.json` |
| **`robots.txt`** | `public/robots.txt` | Permite a Google y al rastreador de AdSense leer la web y les indica dónde está el sitemap |

Si alguna vez crees que hay que cambiar algo de esta tabla (por ejemplo, porque AdSense o Search
Console lo piden), hazlo en una rama, cambia solo eso y comprueba en producción que AdSense y Search
Console siguen sin errores.


---

## 7. AdSense

### 7.1 Volver a solicitarlo

Pide la revisión **solo cuando se cumplan las cuatro condiciones**:

1. **Las páginas nuevas están indexadas.** En Search Console → **Páginas**, las calculadoras, las
   guías y las páginas de los estados aparecen como indexadas. Para comprobar una URL concreta, usa
   la sección 8.1.
2. **Hay clics cada semana.** En Search Console → **Rendimiento**, la web recibe clics desde Google
   todas las semanas, no solo de forma puntual.
3. **Al menos una página está en posición 10 o mejor** (primera página de Google) para alguna
   búsqueda. Lo ves en Rendimiento → **Páginas**, con la columna *Posición media* activada.
4. **Las cifras de 2027 están publicadas**: has hecho la actualización anual (sección 3) y la web
   muestra el año nuevo.

Cuando se cumplan las cuatro:

1. Entra en adsense.google.com → **Sitios**.
2. Abre netwagetax.com y marca la casilla **"Confirmo que he resuelto los problemas"**.
3. Pulsa **Solicitar revisión**.

**Haz una sola solicitud y espera la respuesta**, aunque tarde semanas. No lo pidas "por probar": cada
rechazo deja historial, y solicitarlo antes de tiempo solo retrasa la aprobación.

Mientras tanto, la web está preparada: el script de AdSense ya está en el `<head>` y los huecos de
los anuncios ya están en el código, pero sin `slotId` no muestran nada en producción (sección 7.2).

### 7.2 Si lo aprueban: crear los bloques de anuncios y conectarlos

**1. Crea los bloques en el panel.** En AdSense → **Anuncios** → **Por bloque de anuncios** →
**Anuncios de display**:

- Ponle como nombre el de la ubicación de la tabla de abajo (por ejemplo, `calculator-top`), para
  reconocerlo luego en los informes.
- Elige forma **horizontal** y tamaño **adaptable** (*responsive*).
- Pulsa **Crear**. AdSense te enseña un código con una línea `data-ad-slot="1234567890"`. Ese número
  es el **`slotId`**. Cópialo; el resto del código no hace falta, porque el componente ya lo genera.

Crea un bloque por cada una de estas seis ubicaciones. Las páginas que comparten ubicación usan el
mismo bloque.

| Ubicación (`placement`) | Archivo | Dónde está en la página |
| :-- | :-- | :-- |
| `paycheck-top` | `src/pages/tools/paycheck-calculator.astro` | Debajo del título, encima de la calculadora (solo en pantallas medianas y grandes) |
| `paycheck-bottom` | `src/pages/tools/paycheck-calculator.astro` | Después de las preguntas frecuentes, antes del aviso legal |
| `calculator-top` | `src/pages/tools/obbba-tax-calculator.astro`, `src/pages/tools/senior-deduction-calculator.astro` y `src/pages/tools/car-loan-interest-deduction-calculator.astro` | Debajo del título, encima de la calculadora (solo en pantallas medianas y grandes) |
| `calculator-bottom` | Las mismas tres páginas | Después de las preguntas frecuentes, antes del aviso legal |
| `guide-tips-states-top` | `src/pages/guides/which-states-tax-tips-and-overtime.astro` | Debajo de la cabecera (solo en pantallas medianas y grandes) |
| `guide-tips-states-bottom` | `src/pages/guides/which-states-tax-tips-and-overtime.astro` | Después de las preguntas frecuentes, antes de las fuentes |

**2. Pon cada `slotId` en el código.** En cada archivo, busca el componente `<AdSlot ... />` que
tiene ese `placement` y añádele el número:

```astro
<!-- Antes -->
<AdSlot client:visible format="leaderboard" placement="calculator-top" />

<!-- Después -->
<AdSlot client:visible format="leaderboard" placement="calculator-top" slotId="1234567890" />
```

No cambies nada más del componente: `client:visible`, `format` y `placement` tienen que quedarse
como están. El componente está en `src/components/AdSlot.tsx`: reserva el alto del anuncio para que
la página no salte al cargarlo, y no muestra nada si falta el `slotId`.

Publica con el procedimiento de la sección 2.

**3. Reglas de colocación.** Son normas de AdSense, y los huecos actuales ya las cumplen. Si alguna
vez añades uno nuevo:

- **Nunca entre el formulario y el resultado** de una calculadora.
- **Nunca junto a botones**, sobre todo los de imprimir y descargar (PDF, Word, Excel).
- **Nunca en ventanas emergentes (modales).** `src/components/ExportAdModal.tsx`, a pesar del
  nombre, es la ventana de descarga y no lleva anuncios: no se los añadas nunca.
- En el móvil, no pongas un anuncio encima del primer campo del formulario. Por eso los huecos de
  arriba están dentro de `<div class="hidden md:block">`.

No actives los **anuncios automáticos** (*Auto ads*) en el panel: AdSense los colocaría por su
cuenta, también en sitios que estas reglas prohíben.

**4. Comprobar que se ven.**

1. Abre la página en producción **sin bloqueador de anuncios** y en una pantalla de ordenador (los
   huecos de arriba no se muestran en el móvil).
2. Los primeros días es normal que algunos huecos salgan vacíos: AdSense tarda unas horas en empezar
   a servir anuncios en un bloque nuevo.
3. Para comprobarlo con precisión, abre la consola del navegador (F12 → *Console*) y escribe:

   ```js
   [...document.querySelectorAll('ins.adsbygoogle')].map((a) => a.closest('[data-ad-placement]').dataset.adPlacement + ': ' + a.dataset.adStatus)
   ```

   Cada hueco debe decir `filled` (con anuncio) o `unfilled` (AdSense no tenía anuncio para ese
   momento). Si no aparece ningún hueco, falta el `slotId` o el despliegue no ha terminado.
4. **No hagas clic en el anuncio para comprobarlo** (sección 7.3).

### 7.3 Normas que no se pueden romper

Romper cualquiera de estas normas puede hacer que Google cierre la cuenta para siempre y no pague lo
pendiente:

- **No hagas clic en tus propios anuncios**, ni para probarlos.
- **No pidas a nadie que haga clic** (familia, amigos, grupos de intercambio de clics) ni animes a
  hacerlo en la web ("apóyanos haciendo clic").
- **No uses bots ni compres tráfico** que prometa visitas o clics automáticos. Tampoco recargues
  páginas una y otra vez para generar impresiones.

**Impuestos en España.** Los ingresos de AdSense los paga Google desde fuera de España, pero
**tienes que declararlos en España**. Según cuánto ingreses y con qué regularidad, puede que tengas
que darte de alta como actividad económica. Además, AdSense te pedirá información fiscal de EE. UU.
(formulario W-8BEN). **Antes de cobrar el primer pago, consulta con una gestoría** cómo darte de
alta y cómo declararlo.

---

## 8. Search Console

Search Console (search.google.com/search-console) muestra cómo ve Google la web: qué páginas están
indexadas, para qué búsquedas aparece y en qué posición.

### 8.1 Pedir la indexación de una URL

Úsalo cuando publiques una página nueva o cambies mucho una existente:

1. Pega la URL completa (por ejemplo, `https://netwagetax.com/state-taxes/texas/`) en la barra
   **Inspeccionar cualquier URL** de la parte superior.
2. Espera a que termine la comprobación. Si dice que la URL no está en Google, o que ha cambiado,
   pulsa **Solicitar indexación**.
3. Google la añade a su cola. Puede tardar de unos días a un par de semanas.

Hay un límite diario de solicitudes, y pedirla varias veces para la misma URL no la acelera. El
sitemap (`sitemap-index.xml`, ya enviado en **Sitemaps**) avisa a Google de todas las páginas, así
que solo hace falta pedirla a mano para las más importantes.

### 8.2 Qué mirar cada semana

En **Rendimiento** → **Resultados de búsqueda**, con los últimos 28 días y las cuatro métricas
activadas (clics, impresiones, CTR y **posición media**):

- **Pestaña Consultas:** las búsquedas por las que apareces. Fíjate en las que tienen muchas
  impresiones y posición media entre 5 y 20: son las que más se pueden mejorar (title, descripción,
  una pregunta en la FAQ...). Así se mejoraron en octubre de 2026 las páginas de los estados sin
  impuesto.
- **Pestaña Páginas:** qué páginas reciben más impresiones y clics, y su posición. Compara con la
  semana anterior para ver si alguna sube o baja mucho.

Apunta cada semana dos o tres cifras (clics totales, la mejor posición y la página con más
impresiones): así sabrás cuándo se cumplen las condiciones para AdSense (sección 7.1).

### 8.3 Estados de indexación: cuáles son normales y cuáles son problemas

En **Indexación** → **Páginas** verás por qué hay páginas sin indexar.

**Normales (no hay que hacer nada):**

| Estado | Qué significa |
| :-- | :-- |
| **Página con redirección** | La URL redirige a otra. Es lo esperado para `/states` y para las direcciones sin barra final, que van a la versión con `/` |
| **Descubierta: actualmente sin indexar** | Google conoce la URL pero aún no la ha visitado. Es habitual en una web joven: la irá rastreando |
| **Rastreada: actualmente sin indexar** | Google la ha visitado y de momento ha decidido no incluirla. También es habitual. Si le pasa durante meses a una página importante, mejora su contenido y pide la indexación (sección 8.1) |
| **Página alternativa con etiqueta canónica adecuada** | Es una variante de otra página (por ejemplo, con `?state=TX`) y Google usa la versión canónica |

**Problemas (hay que arreglarlos):**

| Estado | Qué significa | Qué hacer |
| :-- | :-- | :-- |
| **No se ha encontrado (404)** | Una URL que Google conocía ya no existe | Si la página debería existir, arréglala. Si la quitaste o la moviste a propósito, añade una redirección permanente en `vercel.json` a la página nueva |
| **Error de servidor (5xx)** | La web falló cuando Google la visitó | Ejecuta `npm run check:prod` y mira el estado del despliegue en Vercel. Si coincide con una publicación, revierte (sección 5) |

Cuando arregles un problema, entra en el detalle del estado y pulsa **Validar corrección** para que
Google lo vuelva a comprobar.
