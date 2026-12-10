#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*1093);
const char*f[]={"","1 100","0 0","11 11","0 1000000000000000000","1000000000000000000 1000000000000000000","121212121212121212 989898989898989898","0 1000"};
if(t<=7){puts(f[t]);return 0;}
unsigned long long a=r()%1000000000000000001ULL,b=r()%1000000000000000001ULL;if(a>b)swap(a,b);if(t==8){a%=100000;b=a+r()%100000;}printf("%llu %llu\n",a,b);}
