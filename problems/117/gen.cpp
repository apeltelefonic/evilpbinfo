#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("4\n2 100\n1 19\n2 27\n1 25");return 0;}
int N[]={0,0,1,5,10,100,1000,100000,200000,200000,200000};int n=N[t];printf("%d\n",n);
for(int i=0;i<n;i++){long long d=t<5?rnd(1,4):(t==8?rnd(1,1000):(t==9?1000000000:rnd(1,t==10?1:n)));long long p=t==10?1000000000:rnd(1,1000000000);if(t==7)d=rnd(1,1000000000);printf("%lld %lld\n",d,p);}
}
