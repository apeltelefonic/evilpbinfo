#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("4\n6 1 6 3");return 0;}
int N[]={0,0,1,2,10,100,1000,100000,200000,200000,200000};int n=N[t];printf("%d\n",n);
for(int i=0;i<n;i++){long long x=t==10?1000000:(t==9?1000000-i:rnd(1,t<5?10:1000000));printf("%lld ",x);}puts("");
}
