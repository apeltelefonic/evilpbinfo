#include <cstdio>
#include <random>
#include <cstdlib>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*13);
 long long a[]={0,10,0,1,1000,1000000,10000000};
 if(t<=6){ printf("%lld\n",a[t]); return 0; }
 long long n = r()%1000000000000000000LL; if(t==10) n=1000000000000000000LL; printf("%lld\n",n); }
