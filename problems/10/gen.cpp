#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*101);
 long long a[]={0,6666,0,59,3600,86399,86400};
 long long s = t<=6 ? a[t] : (long long)(r()%1000000001LL); if(t==10) s=1000000000;
 printf("%lld\n",s); }
