#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*359);
const char*f[]={"","2 3","0 0","0 1000000000000000000","1000000008 1000000000000000000","1000000007 5","1 999999999999999999"};
if(t<=6){puts(f[t]);return 0;}
printf("%llu %llu\n",r()%1000000000000000001ULL,r()%1000000000000000001ULL);}
