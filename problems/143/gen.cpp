#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*41);
const char*f[]={"","1050 1","0 0","0 5","100 1","1000000000000000000 0","1000000000000000000 1"};
if(t<=6){puts(f[t]);return 0;}
long long n=r()%1000000000000000000ULL;int k=r()%10;if(t==7){n=0;for(int i=0;i<17;i++)n=n*10+(r()%2?k:r()%10);}printf("%lld %d\n",n,k);}
