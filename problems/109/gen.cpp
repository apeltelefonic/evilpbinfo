#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("4 10\n5 10\n4 40\n6 30\n3 50");return 0;}
int N[]={0,0,1,5,20,100,500,1000,1000,1000,1000},Gs[]={0,0,1,30,100,1000,5000,10000,10000,10000,10000};int n=N[t],G=Gs[t];printf("%d %d\n",n,G);
for(int i=0;i<n;i++){long long g=t==2?2:(t==9?rnd(1,10000):rnd(1,t<6?50:3000));long long val=t==10?1000000000:rnd(1,1000000000);printf("%lld %lld\n",g,val);}
}
