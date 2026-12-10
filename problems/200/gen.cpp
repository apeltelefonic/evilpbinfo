#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*353);
const char*f[]={"","2 10 1000","5 0 1","0 0 1000000000000000000","999999999999999999 999999999999999999 1000000000000000000","3 1000000000000000000 1000000000000000000"};
if(t<=5){puts(f[t]);return 0;}
unsigned long long E=1000000000000000000ULL;printf("%llu %llu %llu\n",r()%(E+1),r()%(E+1),t==6?999999999999999989ULL:r()%E+1);}
