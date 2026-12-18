# Πηγές υλικού

Κάθε αρχείο που δεν το φτιάξαμε εμείς γράφεται εδώ πριν μπει στο repository: από πού ήρθε, ποιος το έφτιαξε και με ποια άδεια.

| Αρχείο | Πρωτότυπο | Δημιουργός | Πηγή | Άδεια |
| --- | --- | --- | --- | --- |
| `models/sofa.glb` | Sofa 03 | Fran Calvente | https://polyhaven.com/a/sofa_03 | CC0 |
| `models/armchair.glb` | Arm Chair 01 | Kirill Sannikov | https://polyhaven.com/a/ArmChair_01 | CC0 |
| `models/bookshelf.glb` | Wooden Bookshelf Worn | Ulan Cabanilla | https://polyhaven.com/a/wooden_bookshelf_worn | CC0 |
| `textures/wall_*.jpg` | Wooden Panels | Dimitrios Savva | https://polyhaven.com/a/wooden_panels | CC0 |
| `textures/ceiling_*.jpg` | Dark Paneled Wood | Dimitrios Savva | https://polyhaven.com/a/dark_paneled_wood | CC0 |
| `textures/floor_*.jpg` | Old Wood Floor | Guillaume Monsergent | https://polyhaven.com/a/old_wood_floor | CC0 |
| `textures/fir_*.png` | Fir Sapling Medium | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/fir_sapling_medium | CC0 |
| `textures/snow_*.jpg` | Snow 02 | Rob Tuytel | https://polyhaven.com/a/snow_02 | CC0 |

Η άδεια του Poly Haven: https://polyhaven.com/license

## Επεξεργασία

Τα μοντέλα κατέβηκαν σε μορφή glTF με υφές 1k και πακεταρίστηκαν σε ένα αρχείο `.glb` το καθένα, με υφές JPEG έως 1024 px (`gltf-transform resize` και `gltf-transform jpeg`). Η γεωμετρία δεν άλλαξε.

Οι υφές κατέβηκαν σε 1k JPEG. Το χρώμα (`_diff`) και το ανάγλυφο (`_nor`) έμειναν στα 1024 px και η τραχύτητα (`_rough`) μίκρυνε στα 512 px.

Τα έλατα (`fir_*.png`) δεν είναι το ίδιο το μοντέλο, που έχει πάνω από 2 εκατομμύρια τρίγωνα. Είναι τρεις εικόνες με διαφάνεια που βγήκαν από πλάγια απόδοση του μοντέλου, και το χιόνι στα κλαδιά προστέθηκε με επεξεργασία εικόνας.
