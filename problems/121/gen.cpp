#include <cstdio>
#include <cstdlib>
#include <random>
#include <string>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937_64 R(t*7919+13);auto rnd=[&](long long a,long long b){return a+(long long)(R()%(unsigned long long)(b-a+1));};
if(t==1){puts("6 2\n616166");return 0;}
int N[]={0,0,1,5,10,100,1000,100000,1000000,1000000,1000000},K[]={0,0,0,2,9,50,1,50000,500000,999999,0};int n=N[t];printf("%d %d\n",n,K[t]);
string s;for(int i=0;i<n;i++){char ch;if(t==9)ch=char(48+(9-i%10));else if(t==8)ch=char(48+i%10);else ch=char(48+rnd(t==5?0:0,9));if(i==0&&ch==48)ch=49;if(t==4)ch=i==0?49:48;s+=ch;}puts(s.c_str());
}
