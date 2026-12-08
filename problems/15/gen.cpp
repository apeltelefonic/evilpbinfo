#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*127);
 long long a[]={0,6,1,27,837799,670617279,77031,63728127,999999999,113383,1000000000};
 printf("%lld\n",a[t]); }
