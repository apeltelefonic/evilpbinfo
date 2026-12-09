#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("6 2");return 0;}
int N[]={0,0,1,2,10,20,99,1000,5000,5000,5000},K[]={0,0,1,1,3,20,5,30,1,2500,5000};printf("%d %d\n",N[t],K[t]);
}
