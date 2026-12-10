#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*99991);
const char*f[]={"","666 -13 7","5 5 5","3 2 1","1 3 2","2 1 2","-999999999999999999 999999999999999999 0"};
if(t<=6){puts(f[t]);return 0;}
long long x[3];for(int i=0;i<3;i++)x[i]=(long long)(r()%1999999999999999999ULL)-999999999999999999LL;if(t==8)x[2]=x[0];printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
