#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("2\n666\n13");return 0;}
int T[]={0,0,1,10,100,1000,10000,100000,100000,100000,100000};printf("%d\n",T[t]);
for(int i=0;i<T[t];i++){long long s;if(t==2)s=1;else if(t==10)s=1000000000000000000LL-rnd(0,1000);else if(t<6)s=rnd(1,1000);else s=rnd(1,t==9?1000000000000000000LL:1000000000);printf("%lld\n",s);}
}
