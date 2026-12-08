#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*113);
 long long a[]={0,10,0,1,2,666};
 long long n = t<=5 ? a[t] : r()%1000000000000LL; if(t==8) n=499999500000LL; if(t==9) n=499999500000LL-1; if(t==10) n=1000000000000LL;
 printf("%lld\n",n); }
