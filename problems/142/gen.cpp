#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*37);
const char*f[]={"","9091","0","1000000000000000000","999999999999999999","5","100"};
if(t<=6){puts(f[t]);return 0;}
printf("%lld\n",(long long)(r()%1000000000000000000ULL));}
