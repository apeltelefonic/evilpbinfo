#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*757);
if(t==1){puts("3\n3 1 4 7\n2 2 8\n1 5");return 0;}
int k=t==2?1:t<5?5:t==5?100000:t==6?2:t==7?1000:t==8?100:50000,N=t<5?30:1000000;if(t==2)N=10;
vector<int>len(k,1);for(int i=k;i<N;i++)len[r()%k]++;printf("%d\n",k);
for(int i=0;i<k;i++){vector<long long>l(len[i]);for(auto&x:l)x=t==9?(long long)(r()%10):(long long)(r()%2000000001)-1000000000;sort(l.begin(),l.end());printf("%d",len[i]);for(auto x:l)printf(" %lld",x);puts("");}}
