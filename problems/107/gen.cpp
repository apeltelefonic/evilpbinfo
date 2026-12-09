#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*107+41);
 if(t==1){puts("6\n1 2 3\n2 3 4\n2 4 2\n4 5 6\n1 6 1");return 0;}
 int n=t==2?1:t==3?2:t<=4?10:t<=6?1000:100000;int W=t>=8?1000000000:100;
 vector<int>perm(n);iota(perm.begin(),perm.end(),1);shuffle(perm.begin(),perm.end(),r);
 printf("%d\n",n);for(int i=1;i<n;i++){int j=(t==9)?i-1:(t==10?0:(t==7?max(0,i-1-(int)(r()%3)):r()%i));printf("%d %d %d\n",perm[i],perm[j],(int)(r()%W+1));}}
